import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export async function generateSchoolUserId(schoolId: string): Promise<string> {
  // Try the DB function first
  const { data: rpcData, error: rpcError } = await (admin as any).rpc('generate_school_user_id', {
    _school_id: schoolId,
  });

  if (!rpcError && rpcData) return rpcData as string;

  // Fallback: direct table queries
  const { data: school } = await admin.from('schools').select('code').eq('id', schoolId).single();
  const code = (school?.code ?? 'SCH').toUpperCase().replace(/[0-9]+$/, '');
  const year = new Date().getFullYear().toString();

  const { data: existing } = await admin
    .from('school_id_sequences')
    .select('last_seq')
    .eq('school_id', schoolId)
    .maybeSingle();

  const nextSeq = (existing?.last_seq ?? 0) + 1;

  await admin
    .from('school_id_sequences')
    .upsert({ school_id: schoolId, last_seq: nextSeq }, { onConflict: 'school_id' });

  return `${code}-${year}-${String(nextSeq).padStart(4, '0')}`;
}
