import { Otp } from '../../models/core/Otp.js';
import { env } from '../../config/env.js';
import { hashToken, numericOtp, safeEqual } from '../../utils/crypto.js';
import { sendMail, otpVerifyEmail, otpResetEmail } from '../email/index.js';
import { log as auditLog } from '../audit/auditService.js';
import { AUDIT_ACTIONS, OTP_PURPOSES } from '../../config/constants.js';

function ttlMs() {
  return env.otp.ttlMinutes * 60 * 1000;
}

async function recentOtpExists({ email, phone, purpose }) {
  const cooldownMs = env.otp.resendCooldownSeconds * 1000;
  const since = new Date(Date.now() - cooldownMs);
  const query = { purpose, createdAt: { $gte: since }, consumedAt: null };
  if (email) query.email = email;
  if (phone) query.phone = phone;
  return Otp.findOne(query).lean();
}

export async function sendOtp({ email = null, phone = null, purpose, userId = null, req = null, name = null }) {
  if (!email && !phone) {
    const err = new Error('Either email or phone is required');
    err.statusCode = 400;
    throw err;
  }

  const existing = await recentOtpExists({ email, phone, purpose });
  if (existing) {
    const waitSec = Math.ceil(
      (env.otp.resendCooldownSeconds * 1000 -
        (Date.now() - new Date(existing.createdAt).getTime())) / 1000
    );
    const err = new Error(`Please wait ${waitSec}s before requesting another code`);
    err.statusCode = 429;
    throw err;
  }

  const code = numericOtp(env.otp.length);
  const codeHash = hashToken(code);

  await Otp.create({
    userId,
    email: email || null,
    phone: phone || null,
    codeHash,
    purpose,
    maxAttempts: env.otp.maxAttempts,
    expiresAt: new Date(Date.now() + ttlMs()),
    ip: req?.ip || '',
    userAgent: req?.headers?.['user-agent'] || '',
  });

  if (email) {
    const tpl = purpose === OTP_PURPOSES.PASSWORD_RESET
      ? otpResetEmail({ name, code, expiresInMinutes: env.otp.ttlMinutes })
      : otpVerifyEmail({ name, code, expiresInMinutes: env.otp.ttlMinutes });

    await sendMail({ to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  }

  await auditLog({
    action: AUDIT_ACTIONS.OTP_SENT,
    actorId: userId,
    actorEmail: email,
    req,
    meta: { purpose, phone: phone || undefined },
    message: `OTP sent (${purpose})`,
  });

  return { sent: true, expiresInMinutes: env.otp.ttlMinutes };
}

export async function verifyOtp({ email = null, phone = null, purpose, code }) {
  if ((!email && !phone) || !code) {
    const err = new Error('email/phone and code are required');
    err.statusCode = 400;
    throw err;
  }

  const query = { purpose, consumedAt: null, expiresAt: { $gt: new Date() } };
  if (email) query.email = email;
  if (phone) query.phone = phone;

  const otp = await Otp.findOne(query).sort({ createdAt: -1 });
  if (!otp) {
    const err = new Error('No active code found. Request a new one.');
    err.statusCode = 400;
    throw err;
  }

  if (otp.isExhausted()) {
    const err = new Error('Too many attempts. Request a new code.');
    err.statusCode = 429;
    throw err;
  }

  const codeHash = hashToken(String(code));
  const match = safeEqual(codeHash, otp.codeHash);

  if (!match) {
    await otp.incrementAttempts();
    await auditLog({
      action: AUDIT_ACTIONS.OTP_FAILED,
      actorEmail: email,
      status: 'failure',
      meta: { purpose, attempts: otp.attempts },
    });
    const err = new Error('Invalid code');
    err.statusCode = 400;
    throw err;
  }

  await otp.consume();

  await auditLog({
    action: AUDIT_ACTIONS.OTP_VERIFIED,
    actorEmail: email,
    meta: { purpose },
  });

  return { verified: true };
}
