import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/integrations/supabase/admin';

export async function POST(request: NextRequest) {
  const { targetUserId, accessToken } = await request.json();

  if (!targetUserId || !accessToken) {
    return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
  }

  // Verify caller from access token
  const userClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } }, auth: { persistSession: false } }
  );

  const { data: { user: caller }, error: authError } = await userClient.auth.getUser();
  if (authError || !caller) {
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 401 });
  }

  if (targetUserId === caller.id) {
    return NextResponse.json({ success: false, error: 'You cannot delete your own account' }, { status: 400 });
  }

  const { data: callerRole } = await supabaseAdmin.rpc('get_user_role', { _user_id: caller.id });
  if (callerRole !== 'superadmin' && callerRole !== 'admin') {
    return NextResponse.json({ success: false, error: 'Insufficient permissions' }, { status: 403 });
  }

  if (callerRole === 'admin') {
    const { data: callerSchoolId } = await supabaseAdmin.rpc('get_user_school_id', { _user_id: caller.id });
    const { data: targetSchoolId } = await supabaseAdmin.rpc('get_user_school_id', { _user_id: targetUserId });
    if (!callerSchoolId || callerSchoolId !== targetSchoolId) {
      return NextResponse.json({ success: false, error: 'You can only delete users in your school' }, { status: 403 });
    }
    const { data: targetRole } = await supabaseAdmin.rpc('get_user_role', { _user_id: targetUserId });
    if (targetRole === 'admin' || targetRole === 'superadmin') {
      return NextResponse.json({ success: false, error: 'You cannot delete admin or superadmin users' }, { status: 403 });
    }
  }

  try {
    await supabaseAdmin.from('student_guardians').delete().eq('guardian_id', targetUserId);
    await supabaseAdmin.from('pickup_sessions').delete().eq('guardian_id', targetUserId);
    await supabaseAdmin.from('user_roles').delete().eq('user_id', targetUserId);
    await supabaseAdmin.from('profiles').delete().eq('id', targetUserId);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(targetUserId);
    if (error) return NextResponse.json({ success: false, error: 'Failed to delete user account' }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to delete user' }, { status: 500 });
  }
}
