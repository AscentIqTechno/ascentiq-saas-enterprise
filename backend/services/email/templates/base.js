import { env } from '../../../config/env.js';

/**
 * Shared HTML email layout.
 * Inline styles only (email clients strip <style> tags).
 */
export function baseLayout({ title, heading, bodyHtml, ctaText, ctaUrl, footerNote }) {
  const year = new Date().getFullYear();
  const brand = env.platformName;

  const cta = ctaText && ctaUrl ? `
    <tr>
      <td style="padding: 24px 40px 8px 40px;" align="center">
        <a href="${ctaUrl}"
           style="display:inline-block;padding:12px 28px;background:#22C79A;color:#ffffff;
                  text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">
          ${ctaText}
        </a>
      </td>
    </tr>` : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0"
               style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;
                      box-shadow:0 4px 20px rgba(0,0,0,0.06);">
          <tr>
            <td style="background:#1A1F2E;padding:28px 40px;" align="left">
              <span style="color:#22C79A;font-size:22px;font-weight:700;letter-spacing:-0.5px;">
                ${brand}
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 40px 12px 40px;">
              <h1 style="margin:0 0 16px 0;color:#1A1F2E;font-size:22px;line-height:1.3;">${heading}</h1>
              <div style="color:#4B5563;font-size:15px;line-height:1.6;">${bodyHtml}</div>
            </td>
          </tr>
          ${cta}
          <tr>
            <td style="padding:32px 40px 8px 40px;">
              <hr style="border:none;border-top:1px solid #E5E7EB;" />
            </td>
          </tr>
          <tr>
            <td style="padding:0 40px 32px 40px;">
              <p style="margin:0;color:#9CA3AF;font-size:12px;line-height:1.6;">
                ${footerNote || `If you didn't request this email, you can safely ignore it.`}
              </p>
              <p style="margin:12px 0 0 0;color:#9CA3AF;font-size:12px;">
                © ${year} ${brand}. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
