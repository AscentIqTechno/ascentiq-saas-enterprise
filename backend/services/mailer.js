import nodemailer from 'nodemailer';

const BRAND = {
  name: 'AscentIQ',
  product: 'AscentIQ HRMS',
  tagline: 'The Ultimate SaaS Platform',
  bg: '#0a0a0a',
  card: '#121212',
  border: '#27272a',
  accent: '#4ade80',
  accentDark: '#38c172',
  text: '#ffffff',
  muted: '#a1a1aa',
  faint: '#71717a',
  logoUrl:
    process.env.BRAND_LOGO_URL ||
    `${process.env.FRONTEND_URL || ''}/logo.png`,
  supportEmail: process.env.SMTP_FROM || process.env.SMTP_USER || 'support@ascentiq.io',
};

export function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user) {
    console.warn('[mailer] SMTP not configured (missing SMTP_HOST or SMTP_USER)');
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

/**
 * Branded HTML wrapper matching the AscentIQ / BankHRMS dark UI.
 */
function renderBrandEmail({  preheader, heading, intro, bodyHtml, ctaLabel, ctaUrl, footerNote, logoUrl, brandName } ) {
  const cta = ctaUrl
    ? `
      <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0">
        <tr>
          <td style="border-radius:8px;background:${BRAND.accent}">
            <a href="${ctaUrl}"
               style="display:inline-block;padding:12px 24px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#09090b;text-decoration:none;border-radius:8px">
              ${ctaLabel || 'Continue'}
            </a>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 8px;font-size:12px;color:${BRAND.faint};word-break:break-all">
        Or paste this link into your browser:<br/>
        <a href="${ctaUrl}" style="color:${BRAND.accent};text-decoration:underline">${ctaUrl}</a>
      </p>
    `
    : '';

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${heading}</title>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.bg};font-family:Arial,Helvetica,sans-serif;">
    <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0">
      ${preheader || ''}
    </span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${BRAND.bg};padding:32px 16px">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:${BRAND.card};border:1px solid ${BRAND.border};border-radius:16px;overflow:hidden">
            <!-- Header / Brand -->
            <tr>
              <td style="padding:24px 28px 8px 28px;">
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="vertical-align:middle;">
                      <div style="width:36px;height:36px;border-radius:8px;background:#4ade80;color:#09090b;font-weight:700;display:inline-flex;align-items:center;justify-content:center;font-size:14px;letter-spacing:-0.5px;">AS</div>
                    </td>
                    <td style="vertical-align:middle;padding-left:12px;">
                      <div style="font-size:15px;font-weight:700;color:${BRAND.text};letter-spacing:-0.2px;">
                        ${(brandName || BRAND.name)}
                      </div>
                      <div style="font-size:11px;color:${BRAND.accent};">
                        ${BRAND.product} · ${BRAND.tagline}
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding:16px 28px 8px 28px;">
                <h1 style="margin:0 0 8px;font-size:22px;line-height:1.3;color:${BRAND.text};font-weight:700;">
                  ${heading}
                </h1>
                ${intro ? `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:${BRAND.muted};">${intro}</p>` : ''}
                <div style="font-size:14px;line-height:1.6;color:${BRAND.muted};">
                  ${bodyHtml || ''}
                </div>
                ${cta}
              </td>
            </tr>

            <!-- Divider -->
            <tr>
              <td style="padding:8px 28px;">
                <div style="height:1px;background:${BRAND.border};"></div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:8px 28px 24px 28px;">
                <p style="margin:0 0 6px;font-size:12px;line-height:1.5;color:${BRAND.faint};">
                  ${footerNote || "If you didn't request this email, you can safely ignore it."}
                </p>
                <p style="margin:0;font-size:11px;color:${BRAND.faint};">
                  Need help? Contact
                  <a href="mailto:${BRAND.supportEmail}" style="color:${BRAND.accent};text-decoration:none;">${BRAND.supportEmail}</a>
                </p>
                <p style="margin:12px 0 0;font-size:11px;color:${BRAND.faint};">
                  © ${new Date().getFullYear()} ${(brandName || BRAND.name)} · ${BRAND.product}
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

/**
 * Generic mail sender — controllers can call sendMail({ to, subject, html }).
 */
export async function sendMail({ to, subject, html, text, from }) {
  const transporter = createTransport();
  if (!transporter) {
    console.warn('[mailer] SMTP not configured, skipping email to:', to);
    return false;
  }
  if (!to) {
    console.warn('[mailer] sendMail called without `to`');
    return false;
  }
  await transporter.sendMail({
    from: from || process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: subject || `${(brandName || BRAND.name)} Notification`,
    html: html || (text ? undefined : '<p></p>'),
    text,
  });
  return true;
}

/**
 * Password reset email (used by HRMS auth + tenant reset).
 */
export async function sendResetEmail({ to, name, resetUrl }) {
  const html = renderBrandEmail({
    preheader: 'Reset your AscentIQ password',
    logoUrl: 'https://res.cloudinary.com/dpakax09d/image/upload/v1791054365/ascentiq/tenant-logos/tenant_6abcbc8ac5be20151e1b72e2_1791054363521.jpg',
    heading: 'Reset your password',
    intro: `Hi ${name || 'there'}, we received a request to reset your ${BRAND.product} password.`,
    bodyHtml: `<p style="margin:0 0 8px;">Click the button below to choose a new password. This link is valid for <strong style="color:${BRAND.text};">30 minutes</strong> and can only be used once.</p>`,
    ctaLabel: 'Reset password',
    ctaUrl: resetUrl,
    footerNote: "If you didn't request a password reset, you can safely ignore this email — your password will remain unchanged.",
  });

  return sendMail({
    to,
    subject: `Reset your ${BRAND.product} password`,
    html,
  });
}

/**
 * Tenant / team invitation email.
 */
export async function sendInviteEmail({  to, inviterName, tenantName, role, inviteUrl, logoUrl, brandName }) {
  const html = renderBrandEmail({
    preheader: `You're invited to join ${tenantName || BRAND.product}`,
    heading: 'You’re invited',
    intro: `${inviterName || 'An administrator'} invited you to join <strong style="color:${BRAND.text};">${tenantName || BRAND.product}</strong>${role ? ` as <strong style="color:${BRAND.text};">${role}</strong>` : ''}.`,
    bodyHtml: `<p style="margin:0 0 8px;">Accept the invitation below to set up your account and get started. This invite link expires in 7 days.</p>`,
    ctaLabel: 'Accept invitation',
    ctaUrl: inviteUrl,
    footerNote: "If you weren't expecting this invitation, you can safely ignore this email.",
  });

  return sendMail({
    to,
    subject: `You're invited to join ${tenantName || BRAND.product}`,
    html,
  });
}

export default { createTransport, sendMail, sendResetEmail, sendInviteEmail };
