import { baseLayout } from './base.js';

export function otpVerifyEmail({ name, code, expiresInMinutes = 10 }) {
  const subject = `Your ${expiresInMinutes}-minute verification code`;

  const html = baseLayout({
    title: subject,
    heading: `Hi ${name || 'there'}, verify your email`,
    bodyHtml: `
      <p style="margin:0 0 16px 0;">Use the code below to verify your email address:</p>
      <div style="text-align:center;margin:24px 0;">
        <div style="display:inline-block;background:#F3F4F6;border-radius:10px;
                    padding:16px 32px;font-size:32px;font-weight:700;letter-spacing:8px;color:#1A1F2E;">
          ${code}
        </div>
      </div>
      <p style="margin:0;">This code expires in <strong>${expiresInMinutes} minutes</strong>.</p>
    `,
    footerNote: `If you didn't request this, ignore this email. Your account is safe.`,
  });

  const text = `Hi ${name || 'there'},

Your AscentIQ verification code is: ${code}

This code expires in ${expiresInMinutes} minutes.

If you didn't request this, ignore this email.`;

  return { subject, html, text };
}
