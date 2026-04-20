'use server';

import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export async function getGuardianProfiles(guardianIds: string[]): Promise<Record<string, { full_name: string | null; email: string | null; phone: string | null }>> {
  if (!guardianIds.length) return {};
  const { data } = await admin.from('profiles').select('id, full_name, email, phone').in('id', guardianIds);
  const map: Record<string, { full_name: string | null; email: string | null; phone: string | null }> = {};
  (data ?? []).forEach(p => { map[p.id] = { full_name: p.full_name, email: p.email, phone: p.phone }; });
  return map;
}
