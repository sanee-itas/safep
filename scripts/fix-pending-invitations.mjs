import { createClient } from '@supabase/supabase-js';

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Get all pending invitations
const { data: invitations, error } = await s.from('invitations').select('*').is('accepted_at', null);
if (error) { console.error(error.message); process.exit(1); }

const { data: { users } } = await s.auth.admin.listUsers();

let fixed = 0;
for (const inv of invitations) {
  const user = users.find(u => u.email?.toLowerCase() === inv.email?.toLowerCase());
  if (!user) { console.log(`⚠ No auth user found for ${inv.email} — they haven't signed up yet`); continue; }

  // Assign role
  const { error: roleErr } = await s.from('user_roles').upsert(
    { user_id: user.id, role: inv.role, school_id: inv.school_id },
    { onConflict: 'user_id' }
  );
  if (roleErr) { console.error(`Role error for ${inv.email}:`, roleErr.message); continue; }

  // Link students if any
  if (inv.student_ids?.length) {
    await s.from('student_guardians').upsert(
      inv.student_ids.map(sid => ({ student_id: sid, guardian_id: user.id })),
      { onConflict: 'student_id,guardian_id' }
    );
  }

  // Mark accepted
  await s.from('invitations').update({ accepted_at: new Date().toISOString() }).eq('id', inv.id);
  console.log(`✓ ${inv.email} assigned role: ${inv.role}`);
  fixed++;
}

console.log(`\nDone — fixed ${fixed} user(s)`);
