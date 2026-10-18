import { baseLayout } from './base.js';

export function otpResetEmail({ name, code, expiresInMinutes = 10 }) {
  const subject = `Your password reset code`;

  const html = baseLayout({
    title: subject,
    heading: `Hi ${name || 'there'}, reset your password`,
    bodyHtml: `
      <p style="margin:0 0 16px 0;">Use the code below to reset your password:</p>
      <div style="text-align:center;margin:24px 0;">
        <div style="display:inline-block;background:#FEF3C7;border-radius:10px;
                    padding:16px 32px;font-size:32px;font-weight:700;letter-spacing:8px;color:#92400E;">
          ${code}
        </div>
      </div>
      <p style="margin:0;">This code expires in <strong>${expiresInMinutes} minutes</strong>.</p>
      <p style="margin:16px 0 0 0;color:#B45309;font-size:13px;">
        If you did not request a password reset, please secure your account immediately.
      </p>
    `,
    footerNote: `Never share this code with anyone — not even AscentIQ staff.`,
  });

  const text = `Hi ${name || 'there'},

Your AscentIQ password reset code is: ${code}

This code expires in ${expiresInMinutes} minutes.

If you didn't request this, please ignore it.`;

  return { subject, html, text };
}
