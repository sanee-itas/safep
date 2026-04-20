import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export async function POST(request: NextRequest) {
  const { userId, email } = await request.json();
  if (!userId || !email) return NextResponse.json({ error: 'Missing userId or email' }, { status: 400 });

  const normalizedEmail = email.toLowerCase();

  // Check for pending invitation
  const { data: invitation } = await admin
    .from('invitations')
    .select('*')
    .eq('email', normalizedEmail)
    .is('accepted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Check for existing role
  const { data: existingRole } = await admin
    .from('user_roles')
    .select('role, school_id')
    .eq('user_id', userId)
    .maybeSingle();

  // Block uninvited users
  if (!invitation && !existingRole) {
    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json({ error: 'not_invited' }, { status: 403 });
  }

  if (invitation) {
    // Assign role
    await admin.from('user_roles').upsert(
      { user_id: userId, role: invitation.role, school_id: invitation.school_id },
      { onConflict: 'user_id' }
    );

    // Create/update profile
    await admin.from('profiles').upsert({
      id: userId,
      email: normalizedEmail,
      phone: invitation.phone ?? null,
      school_user_id: invitation.school_user_id ?? null,
    }, { onConflict: 'id' });

    // Link students for parents
    if (invitation.student_ids?.length) {
      await admin.from('student_guardians').upsert(
        invitation.student_ids.map((sid: string) => ({
          student_id: sid,
          guardian_id: userId,
          permission_type: 'permanent',
        })),
        { onConflict: 'student_id,guardian_id' }
      );
      for (const sid of invitation.student_ids) {
        await admin.from('audit_logs').insert({
          user_id: invitation.invited_by,
          student_id: sid,
          action: 'guardian_linked',
          details: { guardian_id: userId, guardian_email: normalizedEmail, method: 'invitation' },
        } as any);
      }
    }

    // Assign teacher to grade
    const invAny = invitation as any;
    if (invitation.role === 'teacher' && invAny.grade && invitation.school_id) {
      await admin.from('teacher_grades').upsert(
        { teacher_id: userId, school_id: invitation.school_id, grade: invAny.grade },
        { onConflict: 'school_id,grade' }
      );
    }

    // Mark invitation accepted
    await admin.from('invitations')
      .update({ accepted_at: new Date().toISOString() })
      .eq('id', invitation.id);

    return NextResponse.json({ role: invitation.role, schoolId: invitation.school_id });
  }

  // Returning user — ensure profile exists
  await admin.from('profiles').upsert(
    { id: userId, email: normalizedEmail },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  return NextResponse.json({ role: existingRole!.role, schoolId: existingRole!.school_id });
}
