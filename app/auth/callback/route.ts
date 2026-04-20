import { createClient } from '@/integrations/supabase/server';
import { supabaseAdmin as admin } from '@/integrations/supabase/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && user) {
      const email = user.email!.toLowerCase();

      // Check for pending invitation
      const { data: invitation } = await admin
        .from('invitations')
        .select('*')
        .eq('email', email)
        .is('accepted_at', null)
        .maybeSingle();

      // Check for existing role
      const { data: existingRole } = await admin
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      // Block uninvited users
      if (!invitation && !existingRole) {
        await supabase.auth.signOut();
        await admin.auth.admin.deleteUser(user.id);
        return NextResponse.redirect(`${origin}/login?error=not_invited`);
      }

      if (invitation) {
        // Assign role
        await admin.from('user_roles').upsert(
          { user_id: user.id, role: invitation.role, school_id: invitation.school_id },
          { onConflict: 'user_id' }
        );

        // Create/update profile
        await admin.from('profiles').upsert({
          id: user.id,
          email,
          phone: invitation.phone ?? null,
          school_user_id: invitation.school_user_id ?? null,
        }, { onConflict: 'id' });

        // Link students
        if (invitation.student_ids?.length) {
          await admin.from('student_guardians').upsert(
            invitation.student_ids.map((sid: string) => ({ student_id: sid, guardian_id: user.id })),
            { onConflict: 'student_id,guardian_id' }
          );
          for (const sid of invitation.student_ids) {
            await admin.from('audit_logs').insert({
              user_id: invitation.invited_by,
              student_id: sid,
              action: 'guardian_linked',
              details: { guardian_id: user.id, guardian_email: email, method: 'invitation' },
            } as any);
          }
        }

        // Assign teacher to grade
        const invAny = invitation as any;
        if (invitation.role === 'teacher' && invAny.grade && invitation.school_id) {
          await admin.from('teacher_grades').upsert(
            { teacher_id: user.id, school_id: invitation.school_id, grade: invAny.grade },
            { onConflict: 'school_id,grade' }
          );
        }

        // Mark invitation accepted
        await admin.from('invitations').update({ accepted_at: new Date().toISOString() }).eq('id', invitation.id);
      } else {
        // Returning user — ensure profile row always exists
        await admin.from('profiles').upsert(
          { id: user.id, email },
          { onConflict: 'id', ignoreDuplicates: true }
        );
      }

      const role = invitation?.role ?? existingRole?.role ?? null;
      const dest = role === 'superadmin' ? '/admin-portal' : role === 'admin' ? '/school-admin' : role === 'teacher' ? '/admin' : next;
      return NextResponse.redirect(`${origin}${dest}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
