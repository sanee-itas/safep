import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const sql = readFileSync(join(__dirname, 'migrate.sql'), 'utf8');

const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
    'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
  },
  body: JSON.stringify({ sql }),
});

if (!res.ok) {
  // exec_sql may not exist — use pg REST endpoint instead
  const pgRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/pg`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ query: sql }),
  });

  if (!pgRes.ok) {
    console.error('❌ Could not run migration automatically.');
    console.log('\nPlease run scripts/migrate.sql manually in your Supabase SQL Editor:');
    console.log('https://supabase.com/dashboard/project/_/sql/new\n');
    process.exit(1);
  }
}

console.log('✓ Migration complete — all tables created');

// Now assign superadmin
const email = 'yuswagx@gmail.com';
let { data: { users }, error: listErr } = await supabase.auth.admin.listUsers();
if (listErr) { console.error(listErr.message); process.exit(1); }

let user = users.find(u => u.email === email);
if (!user) {
  const { data, error } = await supabase.auth.admin.createUser({ email, email_confirm: true });
  if (error) { console.error(error.message); process.exit(1); }
  user = data.user;
  console.log(`✓ Created user ${email}`);
}

const { error } = await supabase.from('user_roles').upsert(
  { user_id: user.id, role: 'superadmin', school_id: null },
  { onConflict: 'user_id' }
);
if (error) { console.error(error.message); process.exit(1); }
console.log(`✓ ${email} is now superadmin`);
