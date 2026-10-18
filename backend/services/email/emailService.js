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
