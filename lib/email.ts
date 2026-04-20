import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SES_SMTP_HOST,
  port: 465,
  secure: true,
  auth: { user: process.env.SES_SMTP_USER, pass: process.env.SES_SMTP_PASS },
});

export async function sendInvitationEmail({
  email, role, schoolName, schoolUserId, studentNames, loginUrl,
}: {
  email: string; role: string; schoolName: string; schoolUserId: string;
  studentNames?: string[]; loginUrl: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!process.env.SES_SMTP_HOST) return { success: false, error: 'Email service not configured' };

  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const studentsHtml = studentNames?.length
    ? `<p style="color:#cbd5e1;font-size:14px;margin:0 0 16px;">Your linked children: <strong style="color:#f8fafc;">${studentNames.join(', ')}</strong></p>`
    : '';

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
<div style="max-width:520px;margin:0 auto;padding:40px 24px;">
  <div style="background:#1e293b;border-radius:16px;padding:32px;border:1px solid rgba(255,255,255,0.1);">
    <h1 style="color:#22c55e;font-size:24px;margin:0 0 4px;">🎒 SafePickup</h1>
    <p style="color:#94a3b8;font-size:13px;margin:0 0 28px;">School Dismissal Management</p>
    <h2 style="color:#f8fafc;font-size:20px;margin:0 0 12px;">You've Been Invited!</h2>
    <p style="color:#cbd5e1;font-size:15px;line-height:1.6;margin:0 0 8px;">
      You've been invited as a <strong style="color:#22c55e;">${roleLabel}</strong> at <strong style="color:#f8fafc;">${schoolName}</strong>.
    </p>
    ${studentsHtml}
    <div style="background:#0f172a;border:2px solid #22c55e;border-radius:12px;padding:20px;margin:24px 0;text-align:center;">
      <p style="color:#94a3b8;font-size:12px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px;">Your School ID</p>
      <p style="color:#22c55e;font-size:32px;font-weight:700;font-family:monospace;letter-spacing:4px;margin:0;">${schoolUserId}</p>
      <p style="color:#64748b;font-size:11px;margin:8px 0 0;">Use this ID to sign in to SafePickup</p>
    </div>
    <p style="color:#cbd5e1;font-size:14px;line-height:1.6;margin:0 0 20px;">
      To sign in, go to the login page, enter your School ID, then enter the OTP code sent to this email.
    </p>
    <a href="${loginUrl}" style="display:inline-block;background:#22c55e;color:#0f172a;font-weight:600;font-size:15px;padding:12px 32px;border-radius:12px;text-decoration:none;">Go to Login →</a>
    <p style="color:#475569;font-size:12px;margin:24px 0 0;line-height:1.6;">
      Keep your School ID safe — you'll need it every time you sign in.<br/>
      If you have any issues, contact your school administrator.
    </p>
  </div>
</div></body></html>`;

  try {
    await transporter.sendMail({
      from: `SafePickup <${process.env.SES_FROM_EMAIL}>`,
      to: email,
      subject: `Your SafePickup invitation — School ID: ${schoolUserId}`,
      html,
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function sendPickupCodeEmail({
  email,
  guardianName,
  studentName,
  verificationCode,
  schoolName,
}: {
  email: string;
  guardianName: string;
  studentName: string;
  verificationCode: string;
  schoolName: string;
}): Promise<void> {
  if (!process.env.SES_SMTP_HOST) return;

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
<div style="max-width:520px;margin:0 auto;padding:40px 24px;">
  <div style="background:#1e293b;border-radius:16px;padding:32px;border:1px solid rgba(255,255,255,0.1);">
    <h1 style="color:#22c55e;font-size:24px;margin:0 0 4px;">🎒 SafePickup</h1>
    <p style="color:#94a3b8;font-size:13px;margin:0 0 24px;">${schoolName}</p>
    <h2 style="color:#f8fafc;font-size:20px;margin:0 0 8px;">Your Pickup Verification Code</h2>
    <p style="color:#cbd5e1;font-size:15px;line-height:1.6;margin:0 0 24px;">
      Hi ${guardianName}, you are on your way to pick up <strong style="color:#f8fafc;">${studentName}</strong>.
      Show this code or QR to the staff member at pickup.
    </p>
    <div style="background:#0f172a;border:2px solid #22c55e;border-radius:12px;padding:24px;margin:0 0 24px;text-align:center;">
      <p style="color:#94a3b8;font-size:12px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px;">Verification Code</p>
      <p style="color:#22c55e;font-size:40px;font-weight:700;font-family:monospace;letter-spacing:8px;margin:0;">${verificationCode}</p>
      <p style="color:#64748b;font-size:11px;margin:12px 0 0;">Valid for today's pickup only</p>
    </div>
    <p style="color:#475569;font-size:12px;line-height:1.6;margin:0;">
      If you did not initiate a pickup, please contact your school immediately.
    </p>
  </div>
</div></body></html>`;

  try {
    await transporter.sendMail({
      from: `SafePickup <${process.env.SES_FROM_EMAIL}>`,
      to: email,
      subject: `Your pickup code for ${studentName} — ${verificationCode}`,
      html,
    });
  } catch {
    // non-fatal — parent still has code in app
  }
}
