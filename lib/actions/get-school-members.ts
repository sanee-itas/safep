'use server';

import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export interface SchoolMember {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
}

export async function getSchoolMembers(schoolId: string, excludeUserId: string): Promise<SchoolMember[]> {
  const { data } = await admin
    .from('user_roles')
    .select('user_id, role, profiles:user_id(full_name, email)')
    .eq('school_id', schoolId)
    .neq('user_id', excludeUserId)
    .in('role', ['admin', 'teacher', 'parent']);

  return (data ?? []).map((r: any) => ({
    id: r.user_id,
    full_name: r.profiles?.full_name ?? null,
    email: r.profiles?.email ?? null,
    role: r.role,
  }));
}

// For parents whose schoolId may be null in user_roles,
// derive it from their children's school
export async function getSchoolIdForUser(userId: string): Promise<string | null> {
  // Try user_roles first
  const { data: roleRow } = await admin
    .from('user_roles')
    .select('school_id')
    .eq('user_id', userId)
    .not('school_id', 'is', null)
    .maybeSingle();
  if (roleRow?.school_id) return roleRow.school_id;

  // Fall back to children's school
  const { data: link } = await admin
    .from('student_guardians')
    .select('students(school_id)')
    .eq('guardian_id', userId)
    .limit(1)
    .maybeSingle();
  return (link as any)?.students?.school_id ?? null;
}
