import { NextRequest, NextResponse } from 'next/server';
import { sendInvitationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = await sendInvitationEmail(body);
  return NextResponse.json(result, { status: result.success ? 200 : 500 });
}
