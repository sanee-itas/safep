import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const email = 'Abdallahnasir20@icloud.com'.toLowerCase();

let { data: { users }, error: listErr } = await supabase.auth.admin.listUsers();
if (listErr) { console.error(listErr.message); process.exit(1); }

let user = users.find(u => u.email === email);
if (!user) {
  const { data, error } = await supabase.auth.admin.createUser({ email, email_confirm: true });
  if (error) { console.error(error.message); process.exit(1); }
  user = data.user;
  console.log(`✓ Created auth user ${email}`);
}

// Ensure profile exists
const { error: profileErr } = await supabase.from('profiles').upsert(
  { id: user.id, email: user.email, full_name: null },
  { onConflict: 'id' }
);
if (profileErr) console.warn('Profile upsert warning:', profileErr.message);
else console.log(`✓ Profile ensured for ${email}`);

// Assign superadmin role
const { error } = await supabase.from('user_roles').upsert(
  { user_id: user.id, role: 'superadmin', school_id: null },
  { onConflict: 'user_id' }
);
if (error) { console.error(error.message); process.exit(1); }
console.log(`✓ ${email} is now superadmin — sign in via magic link at /login`);
