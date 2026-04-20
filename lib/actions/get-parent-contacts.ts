'use server';

import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export interface ParentContact {
  id: string;
  full_name: string | null;
  email: string | null;
  role: 'teacher' | 'admin';
  label: string; // e.g. "Grade 3 Teacher" or "School Admin"
}

export async function getParentContacts(guardianId: string): Promise<ParentContact[]> {
  const contacts: ParentContact[] = [];
  const seen = new Set<string>();

  // Get all children of this guardian
  const { data: links } = await admin
    .from('student_guardians')
    .select('student_id, students(grade, school_id)')
    .eq('guardian_id', guardianId);

  if (!links?.length) return [];

  const schoolIds = [...new Set((links ?? []).map((l: any) => l.students?.school_id).filter(Boolean))];
  const childGrades = [...new Set((links ?? []).map((l: any) => l.students?.grade).filter(Boolean))];

  const gradeNum = (g: string) => g.replace(/[^0-9]/g, '');

  for (const schoolId of schoolIds) {
    // Get grade teachers for this school that match child grades
    const { data: tg } = await admin
      .from('teacher_grades')
      .select('teacher_id, grade')
      .eq('school_id', schoolId);

    for (const t of tg ?? []) {
      const matchesChild = childGrades.some(cg => gradeNum(cg) === gradeNum(t.grade));
      if (!matchesChild || seen.has(t.teacher_id)) continue;
      seen.add(t.teacher_id);

      const { data: profile } = await admin
        .from('profiles')
        .select('full_name, email')
        .eq('id', t.teacher_id)
        .single();

      contacts.push({
        id: t.teacher_id,
        full_name: profile?.full_name ?? null,
        email: profile?.email ?? null,
        role: 'teacher',
        label: `${t.grade} Teacher`,
      });
    }

    // Get school admins
    const { data: admins } = await admin
      .from('user_roles')
      .select('user_id')
      .eq('school_id', schoolId)
      .eq('role', 'admin');

    for (const a of admins ?? []) {
      if (seen.has(a.user_id)) continue;
      seen.add(a.user_id);

      const { data: profile } = await admin
        .from('profiles')
        .select('full_name, email')
        .eq('id', a.user_id)
        .single();

      contacts.push({
        id: a.user_id,
        full_name: profile?.full_name ?? null,
        email: profile?.email ?? null,
        role: 'admin',
        label: 'School Admin',
      });
    }
  }

  return contacts;
}
