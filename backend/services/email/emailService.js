import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

let transporter = null;

/**
 * Create / reuse a Nodemailer transporter.
 * Uses SMTP credentials from .env.
 * In dev without SMTP creds -> logs the email to console instead.
 */
export function getTransporter() {
  if (transporter) return transporter;

  const { host, port, secure, user, pass } = env.email;

  if (!host || !user || !pass) {
    logger.warn('Email: SMTP not configured. Emails will be logged to console.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
  });

  logger.info(`Email transporter ready -> ${host}:${port}`);
  return transporter;
}

/**
 * Send an email.
 * @param {Object} opts
 * @param {string} opts.to
 * @param {string} opts.subject
 * @param {string} opts.html
 * @param {string} [opts.text]
 * @param {string} [opts.replyTo]
 */
export async function sendMail({ to, subject, html, text = '', replyTo }) {
  const t = getTransporter();

  const mail = {
    from: env.email.from,
    to,
    subject,
    text: text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    html,
    replyTo: replyTo || env.email.replyTo,
  };

  // Dev fallback: no SMTP -> log
  if (!t) {
    logger.info('📧 [DEV EMAIL]');
    logger.info(`   to:      ${to}`);
    logger.info(`   subject: ${subject}`);
    logger.info(`   preview: ${mail.text.slice(0, 140)}...`);
    return { messageId: `dev-${Date.now()}` };
  }

  try {
    const info = await t.sendMail(mail);
    logger.info(`📧 Email sent -> ${to} (${info.messageId})`);
    return info;
  } catch (err) {
    logger.error(`Email send failed -> ${to}:`, err.message);
    throw err;
  }
}

export async function verifyEmailTransport() {
  const t = getTransporter();
  if (!t) return false;
  try {
    await t.verify();
    logger.info('Email transport verified');
    return true;
  } catch (err) {
    logger.error('Email transport verify failed:', err.message);
    return false;
  }
}



export async function sendTenantMail(tenantId, { to, subject, html, text = '', replyTo, includeBranding = true }) {
  const { Tenant } = await import('../../models/core/Tenant.js');
  const { TenantAppConfig } = await import('../../models/core/TenantAppConfig.js');
  const tenant = await Tenant.findById(tenantId).lean();
  if (!tenant) throw new Error('Tenant not found');

  let cfg = null;
  try {
    cfg = await TenantAppConfig.findOne({ tenantId: tenant._id, appSlug: 'ascentiq-hrms' }).lean();
  } catch { /* ignore */ }

  const workspaceName = cfg?.publishConfig?.workspaceName || tenant.name || 'Workspace';
  const logoUrl = cfg?.publishConfig?.logoUrl || cfg?.theme?.logoUrl || tenant.branding?.logoUrl || 'https://res.cloudinary.com/dpakax09d/image/upload/v1791054365/ascentiq/tenant-logos/tenant_6abcbc8ac5be20151e1b72e2_1791054363521.jpg';
  const primaryColor = cfg?.theme?.primaryColor || tenant.branding?.primaryColor || '#22C79A';

  let finalHtml = html;
  if (includeBranding && html) {
    const header = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto">
        <div style="padding:18px 24px;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;gap:10px">
          ${logoUrl
            ? `<img src="${logoUrl}" alt="${workspaceName}" style="height:32px;width:32px;border-radius:8px;object-fit:cover" />`
            : `<div style="height:32px;width:32px;border-radius:8px;background:${primaryColor};color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:12px">${(workspaceName || 'W').slice(0,2).toUpperCase()}</div>`
          }
          <div>
            <div style="font-size:14px;font-weight:700;color:#111">${workspaceName}</div>
            <div style="font-size:11px;color:#6b7280">AscentIQ HRMS</div>
          </div>
        </div>
    `;
    const footer = `
        <div style="padding:16px 24px;border-top:1px solid #e5e7eb;font-size:11px;color:#6b7280;text-align:center">
          Sent by ${workspaceName} · Managed via AscentIQ HRMS
        </div>
      </div>
    `;
    if (!html.includes('<!--TENANT_BRAND_HEADER-->')) {
      finalHtml = header + `<div style="padding:24px">${html}</div>` + footer;
    } else {
      finalHtml = html.replace('<!--TENANT_BRAND_HEADER-->', header);
    }
  }

  const cfgSmtp = tenant.integrations?.smtp || { mode: 'platform' };
  if (cfgSmtp.mode === 'own') {
    if (!cfgSmtp.url || !cfgSmtp.fromEmail) {
      const err = new Error('Workspace SMTP is not fully configured');
      err.code = 'SMTP_NOT_CONFIGURED';
      throw err;
    }
    let transporter;
    try {
      transporter = nodemailer.createTransport(cfgSmtp.url);
    } catch (e) {
      const err = new Error('Workspace SMTP URL is invalid: ' + e.message);
      err.code = 'SMTP_INVALID';
      throw err;
    }
    const from = cfgSmtp.fromName ? `"${cfgSmtp.fromName}" <${cfgSmtp.fromEmail}>` : cfgSmtp.fromEmail;
    const mail = {
      from, to, subject,
      text: text || finalHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      html: finalHtml,
      replyTo: replyTo || cfgSmtp.fromEmail,
    };
    const info = await transporter.sendMail(mail);
    logger.info(`📧 [tenant ${tenant.slug}] Email sent -> ${to} (${info.messageId})`);
    return info;
  }

  return sendMail({ to, subject, html: finalHtml, text, replyTo });
}
