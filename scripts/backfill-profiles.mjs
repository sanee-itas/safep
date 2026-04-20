import { createClient } from '@supabase/supabase-js';

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { data: { users }, error } = await s.auth.admin.listUsers();
if (error) { console.error(error.message); process.exit(1); }

const rows = users.map(u => ({
  id: u.id,
  email: u.email,
  full_name: u.user_metadata?.full_name ?? null,
  avatar_url: u.user_metadata?.avatar_url ?? null,
  phone: u.phone ?? null,
}));

const { error: upsertErr } = await s.from('profiles').upsert(rows, { onConflict: 'id' });
if (upsertErr) { console.error(upsertErr.message); process.exit(1); }
console.log(`✓ Backfilled ${rows.length} profiles`);
