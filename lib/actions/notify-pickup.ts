'use server';

import { supabaseAdmin as admin } from '@/integrations/supabase/admin';
import { sendSMS } from '@/lib/sms';
import { sendPickupCodeEmail } from '@/lib/email';

type PickupEvent = 'on_my_way' | 'arrived' | 'picked_up' | 'exception';

const eventMessages: Record<PickupEvent, (studentName: string, guardianName: string) => { title: string; body: string; sms: string }> = {
  on_my_way: (s, g) => ({
    title: `${g} is on the way`,
    body: `${g} is heading to pick up ${s}. ETA ~5 min.`,
    sms: `SafePickup: ${g} is on the way to pick up ${s}. ETA ~5 min.`,
  }),
  arrived: (s, g) => ({
    title: `${g} has arrived`,
    body: `${g} is at the school to pick up ${s}. Please prepare the student.`,
    sms: `SafePickup: ${g} has arrived to pick up ${s}. Please prepare the student.`,
  }),
  picked_up: (s, g) => ({
    title: `${s} picked up`,
    body: `${s} has been picked up by ${g}.`,
    sms: `SafePickup: ${s} has been picked up by ${g}.`,
  }),
  exception: (s, g) => ({
    title: `⚠️ Exception — ${s}`,
    body: `A pickup exception was flagged for ${s} (guardian: ${g}). Please review.`,
    sms: `SafePickup ⚠️: Exception flagged for ${s} (guardian: ${g}). Please review immediately.`,
  }),
};

export async function notifyPickupEvent({
  studentId,
  guardianId,
  event,
  verificationCode,
}: {
  studentId: string;
  guardianId: string;
  event: PickupEvent;
  verificationCode?: string;
}) {
  // Fetch student + school
  const { data: student } = await admin
    .from('students')
    .select('name, grade, school_id')
    .eq('id', studentId)
    .single();

  if (!student) return;

  // Fetch guardian profile
  const { data: guardian } = await admin
    .from('profiles')
    .select('full_name, email, phone')
    .eq('id', guardianId)
    .single();

  const guardianName = guardian?.full_name ?? guardian?.email ?? 'A parent';
  const msg = eventMessages[event](student.name, guardianName);

  // Email verification code to parent on on_my_way
  if (event === 'on_my_way' && verificationCode && guardian?.email && student.school_id) {
    const { data: school } = await admin.from('schools').select('name').eq('id', student.school_id).single();
    await sendPickupCodeEmail({
      email: guardian.email,
      guardianName,
      studentName: student.name,
      verificationCode,
      schoolName: school?.name ?? 'Your School',
    });
  }

  const recipientIds: string[] = [];

  // Find teacher assigned to this grade
  if (student.grade && student.school_id) {
    const gradeNum = (g: string) => g.replace(/[^0-9]/g, '');
    const { data: allTg } = await admin
      .from('teacher_grades')
      .select('teacher_id, grade')
      .eq('school_id', student.school_id);

    const matched = (allTg ?? []).find(tg => gradeNum(tg.grade) === gradeNum(student.grade!));
    if (matched) recipientIds.push(matched.teacher_id);
  }

  // Find school admin(s) — notify on arrived + exception
  if ((event === 'arrived' || event === 'exception') && student.school_id) {
    const { data: admins } = await admin
      .from('user_roles')
      .select('user_id')
      .eq('school_id', student.school_id)
      .eq('role', 'admin');

    (admins ?? []).forEach(a => {
      if (!recipientIds.includes(a.user_id)) recipientIds.push(a.user_id);
    });
  }

  if (recipientIds.length === 0) return;

  // Insert in-app notifications + send SMS
  const notifications = recipientIds.map(userId => ({
    user_id: userId,
    title: msg.title,
    body: msg.body,
    type: 'pickup' as const,
    metadata: { studentId, guardianId, event },
  }));

  await admin.from('notifications').insert(notifications);

  // Send SMS to each recipient
  const { data: profiles } = await admin
    .from('profiles')
    .select('id, phone')
    .in('id', recipientIds);

  await Promise.allSettled(
    (profiles ?? [])
      .filter(p => p.phone)
      .map(p => sendSMS(p.phone as string, msg.sms))
  );
}
