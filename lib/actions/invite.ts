'use server';

import { supabaseAdmin as admin } from '@/integrations/supabase/admin';
import { generateSchoolUserId } from '@/lib/school-id';
import { sendInvitationEmail } from '@/lib/email';

interface InvitePayload {
  email: string;
  role: 'admin' | 'teacher' | 'parent';
  schoolId: string;
  phone?: string;
  grade?: string;
  studentIds?: string[];
  invitedBy: string;
  origin: string;
}

export type InviteResult =
  | { success: true; schoolUserId: string; emailSent: boolean }
  | { error: string }
  | { conflict: 'already_registered'; existingRole: string }
  | { conflict: 'role_mismatch'; existingInviteId: string; existingRole: string; newRole: string };

export async function createInvitation(payload: InvitePayload): Promise<InviteResult> {
  const { email, role, schoolId } = payload;

  // 1. Check if user is already registered
  const { data: existingProfile } = await admin
    .from('profiles').select('id').eq('email', email).maybeSingle();

  if (existingProfile) {
    const { data: existingRole } = await admin
      .from('user_roles').select('role').eq('user_id', existingProfile.id).maybeSingle();
    return { conflict: 'already_registered', existingRole: existingRole?.role ?? 'unknown' };
  }

  // 2. Check for existing pending invitation
  const { data: existingInvite } = await admin
    .from('invitations').select('id, role')
    .eq('email', email).eq('school_id', schoolId).is('accepted_at', null).maybeSingle();

  if (existingInvite) {
    if (existingInvite.role === role) {
      return { error: `An invitation for this email as ${role} already exists.` };
    }
    return {
      conflict: 'role_mismatch',
      existingInviteId: existingInvite.id,
      existingRole: existingInvite.role,
      newRole: role,
    };
  }

  return _createInvite(payload);
}

export async function updateInvitationRole(
  inviteId: string,
  newRole: 'admin' | 'teacher' | 'parent',
  grade: string | undefined,
  origin: string,
): Promise<InviteResult> {
  const { data: inv } = await admin
    .from('invitations').select('email, school_id, phone, invited_by')
    .eq('id', inviteId).single();

  if (!inv) return { error: 'Invitation not found' };

  await admin.from('invitations').update({ role: newRole, grade: grade || null } as any).eq('id', inviteId);

  const { data: school } = await admin.from('schools').select('name').eq('id', inv.school_id || '').single();
  const { data: inviteRow } = await admin.from('invitations').select('school_user_id').eq('id', inviteId).single();

  const schoolUserId = inviteRow?.school_user_id || 'N/A';

  await sendInvitationEmail({
    email: inv.email,
    role: newRole,
    schoolName: school?.name ?? 'your school',
    schoolUserId,
    loginUrl: `${origin}/login`,
  });

  return { success: true, schoolUserId, emailSent: true };
}

async function _createInvite(payload: InvitePayload): Promise<InviteResult> {
  const { email, role, schoolId, phone, grade, studentIds, invitedBy, origin } = payload;

  const schoolUserId = await generateSchoolUserId(schoolId);

  const { data: school } = await admin.from('schools').select('name').eq('id', schoolId).single();
  const schoolName = school?.name ?? 'your school';

  let studentNames: string[] = [];
  if (studentIds?.length) {
    const { data: studs } = await admin.from('students').select('name').in('id', studentIds);
    studentNames = (studs ?? []).map((s: any) => s.name);
  }

  const { error: invErr } = await admin.from('invitations').insert({
    email,
    role,
    school_id: schoolId,
    phone: phone || null,
    student_ids: studentIds?.length ? studentIds : null,
    school_user_id: schoolUserId,
    invited_by: invitedBy,
    grade: grade || null,
  } as any);

  if (invErr) return { error: invErr.message };

  const emailResult = await sendInvitationEmail({
    email, role, schoolName, schoolUserId, studentNames,
    loginUrl: `${origin}/login`,
  });

  return { success: true, schoolUserId, emailSent: emailResult.success };
}

export { _createInvite as forceCreateInvitation };
