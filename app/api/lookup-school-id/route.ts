import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

export async function POST(request: NextRequest) {
  const { schoolUserId } = await request.json();
  if (!schoolUserId) return NextResponse.json({ error: 'School ID is required' }, { status: 400 });

  // Normalize: strip spaces, uppercase
  const normalized = schoolUserId.trim().toUpperCase();

  // Check profiles first (accepted invitations)
  const { data: profile } = await admin
    .from('profiles')
    .select('email')
    .eq('school_user_id', normalized)
    .maybeSingle();

  if (profile?.email) {
    return NextResponse.json({ email: profile.email });
  }

  // Fall back to pending invitations (user invited but not yet accepted)
  const { data: invitation } = await admin
    .from('invitations')
    .select('email')
    .eq('school_user_id', normalized)
    .is('accepted_at', null)
    .maybeSingle();

  if (!invitation?.email) {
    return NextResponse.json({ error: 'School ID not found. Please check your ID and try again.' }, { status: 404 });
  }

  return NextResponse.json({ email: invitation.email });
}
