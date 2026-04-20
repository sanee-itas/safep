import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export async function POST(request: NextRequest) {
  // Secure with a shared secret so only your cron job can call this
  const auth = request.headers.get('authorization');
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const todayUTC = new Date();
  todayUTC.setUTCHours(0, 0, 0, 0);

  const { data: stale, error: fetchErr } = await admin
    .from('pickup_sessions')
    .select('id')
    .in('status', ['on_my_way', 'arrived'] as any)
    .lt('created_at', todayUTC.toISOString());

  if (fetchErr) return NextResponse.json({ error: fetchErr.message }, { status: 500 });
  if (!stale?.length) return NextResponse.json({ reset: 0 });

  const { error: updateErr } = await admin
    .from('pickup_sessions')
    .update({ status: 'picked_up', completed_at: todayUTC.toISOString() })
    .in('id', stale.map(s => s.id));

  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

  return NextResponse.json({ reset: stale.length });
}

// Also support GET for Vercel cron (cron jobs use GET)
export async function GET(request: NextRequest) {
  return POST(request);
}
