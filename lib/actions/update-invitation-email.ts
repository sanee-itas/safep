'use server';

import { supabaseAdmin as admin } from '@/integrations/supabase/admin';
import { sendInvitationEmail } from '@/lib/email';

export async function updateInvitationEmail(
  inviteId: string,
  newEmail: string,
  origin: string,
): Promise<{ success: true } | { error: string }> {
  const normalized = newEmail.trim().toLowerCase();

  // Check new email isn't already a registered user
  const { data: existing } = await admin
    .from('profiles').select('id').eq('email', normalized).maybeSingle();
  if (existing) return { error: 'This email already belongs to a registered user.' };

  // Check new email doesn't already have a pending invite at this school
  const { data: inv } = await admin
    .from('invitations').select('*').eq('id', inviteId).single();
  if (!inv) return { error: 'Invitation not found.' };
  if (inv.accepted_at) return { error: 'Cannot edit an accepted invitation.' };

  const { data: duplicate } = await admin
    .from('invitations').select('id')
    .eq('email', normalized)
    .eq('school_id', inv.school_id || '')
    .is('accepted_at', null)
    .neq('id', inviteId)
    .maybeSingle();
  if (duplicate) return { error: 'A pending invitation for this email already exists.' };

  // Update email
  await admin.from('invitations').update({ email: normalized }).eq('id', inviteId);

  // Resend invite email to new address
  const { data: school } = await admin
    .from('schools').select('name').eq('id', inv.school_id || '').single();

  let studentNames: string[] = [];
  if (inv.student_ids?.length) {
    const { data: studs } = await admin.from('students').select('name').in('id', inv.student_ids);
    studentNames = (studs ?? []).map((s: any) => s.name);
  }

  await sendInvitationEmail({
    email: normalized,
    role: inv.role,
    schoolName: school?.name ?? 'your school',
    schoolUserId: inv.school_user_id || '',
    studentNames,
    loginUrl: `${origin}/login`,
  });

  return { success: true };
}
