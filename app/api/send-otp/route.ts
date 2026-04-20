import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin as admin } from '@/integrations/supabase/admin';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 3) return false;
  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const { schoolUserId } = await request.json();
  if (!schoolUserId) return NextResponse.json({ error: 'School ID required' }, { status: 400 });

  const normalized = schoolUserId.trim().toUpperCase();

  if (!checkRateLimit(normalized)) {
    return NextResponse.json({ error: 'Too many requests. Please wait 10 minutes.' }, { status: 429 });
  }

  // Check profiles first (returning users)
  let email: string | null = null;
  let phone: string | null = null;

  const { data: profile } = await admin
    .from('profiles')
    .select('email, phone')
    .eq('school_user_id', normalized)
    .maybeSingle();

  if (profile?.email) {
    email = profile.email;
    phone = profile.phone ?? null;
  } else {
    // Fall back to pending invitation
    const { data: invitation } = await admin
      .from('invitations')
      .select('email, phone')
      .eq('school_user_id', normalized)
      .is('accepted_at', null)
      .maybeSingle();

    if (invitation?.email) {
      email = invitation.email;
      phone = invitation.phone ?? null;
    }
  }

  if (!email) {
    return NextResponse.json({ error: 'School ID not found. Please check your ID and try again.' }, { status: 404 });
  }

  // Send OTP — do NOT pass emailRedirectTo so Supabase sends a 6-digit OTP, not a magic link
  const { error: otpErr } = await admin.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      // No emailRedirectTo = OTP code email, not magic link
    },
  });

  if (otpErr) {
    return NextResponse.json({ error: otpErr.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    email,
    maskedEmail: email.replace(/(.{2}).*(@.*)/, '$1***$2'),
    maskedPhone: phone ? phone.replace(/(\+\d{1,3})\d+(\d{2})$/, '$1*****$2') : null,
  });
}
