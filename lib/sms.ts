import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import nodemailer from 'nodemailer';

const sns = new SNSClient({
  region: process.env.AWS_SNS_REGION ?? 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_SNS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SNS_SECRET_ACCESS_KEY!,
  },
});

const mailer = nodemailer.createTransport({
  host: process.env.SES_SMTP_HOST,
  port: 465,
  secure: true,
  auth: { user: process.env.SES_SMTP_USER, pass: process.env.SES_SMTP_PASS },
});

export async function sendSMS(phone: string, message: string): Promise<{ success: boolean; error?: string }> {
  try {
    await sns.send(new PublishCommand({
      PhoneNumber: phone,
      Message: message,
      MessageAttributes: {
        'AWS.SNS.SMS.SMSType': { DataType: 'String', StringValue: 'Transactional' },
        'AWS.SNS.SMS.SenderID': { DataType: 'String', StringValue: 'SafePickup' },
      },
    }));
    return { success: true };
  } catch (err: any) {
    console.error('SNS SMS failed:', err.message);
    return { success: false, error: err.message };
  }
}

export async function sendOTP(phone: string, email: string, otp: string): Promise<{ success: boolean; channel: 'sms' | 'email' | 'both' | 'failed' }> {
  const message = `Your SafePickup verification code is: ${otp}\n\nExpires in 5 minutes. Do not share this code.`;

  const smsResult = await sendSMS(phone, message);

  if (smsResult.success) {
    return { success: true, channel: 'sms' };
  }

  // Email fallback
  try {
    await mailer.sendMail({
      from: `SafePickup <${process.env.SES_FROM_EMAIL}>`,
      to: email,
      subject: `Your SafePickup verification code: ${otp}`,
      html: `
        <div style="max-width:400px;margin:0 auto;padding:32px;background:#1e293b;border-radius:16px;font-family:system-ui,sans-serif;">
          <h2 style="color:#22c55e;margin:0 0 16px;">SafePickup</h2>
          <p style="color:#cbd5e1;margin:0 0 24px;">Your verification code is:</p>
          <div style="background:#0f172a;border:2px solid #22c55e;border-radius:12px;padding:20px;text-align:center;margin-bottom:24px;">
            <p style="color:#22c55e;font-size:36px;font-weight:700;font-family:monospace;letter-spacing:8px;margin:0;">${otp}</p>
          </div>
          <p style="color:#64748b;font-size:12px;margin:0;">Expires in 5 minutes. Do not share this code.</p>
        </div>
      `,
    });
    return { success: true, channel: 'email' };
  } catch {
    return { success: false, channel: 'failed' };
  }
}

export async function sendPickupNotification(phone: string, studentName: string, event: 'called' | 'complete' | 'temp_approved' | 'temp_rejected'): Promise<void> {
  const messages: Record<string, string> = {
    called: `SafePickup: ${studentName} is being called for pickup. Please proceed to the pickup area.`,
    complete: `SafePickup: Pickup of ${studentName} is complete. Have a great day!`,
    temp_approved: `SafePickup: Your temporary pickup request for ${studentName} has been approved.`,
    temp_rejected: `SafePickup: Your temporary pickup request for ${studentName} has been rejected. Please contact the school.`,
  };
  await sendSMS(phone, messages[event]);
}

export async function sendNewMessageNotification(phone: string, senderName: string, preview: string): Promise<void> {
  await sendSMS(phone, `SafePickup: New message from ${senderName}: "${preview.slice(0, 80)}${preview.length > 80 ? '...' : ''}"`);
}
