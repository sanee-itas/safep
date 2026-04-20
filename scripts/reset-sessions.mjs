import { createClient } from '@supabase/supabase-js';

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Start of today in UTC
const todayUTC = new Date();
todayUTC.setUTCHours(0, 0, 0, 0);

// Find all active sessions created before today
const { data: stale, error: fetchErr } = await s
  .from('pickup_sessions')
  .select('id, student_id, status, created_at')
  .in('status', ['on_my_way', 'arrived'])
  .lt('created_at', todayUTC.toISOString());

if (fetchErr) { console.error('Fetch error:', fetchErr.message); process.exit(1); }

if (!stale?.length) {
  console.log('✓ No stale sessions to reset');
  process.exit(0);
}

console.log(`Found ${stale.length} stale session(s) to expire:`);
stale.forEach(s => console.log(`  - ${s.id} | status: ${s.status} | created: ${s.created_at}`));

const ids = stale.map(s => s.id);
const { error: updateErr } = await s
  .from('pickup_sessions')
  .update({ status: 'picked_up', completed_at: todayUTC.toISOString() })
  .in('id', ids);

if (updateErr) { console.error('Update error:', updateErr.message); process.exit(1); }

console.log(`✓ Expired ${ids.length} stale session(s)`);
