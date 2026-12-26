import { User } from '../../models/core/User.js';
import { hashToken, randomToken } from '../../utils/crypto.js';
import { env } from '../../config/env.js';
import { log as auditLog } from '../audit/auditService.js';
import { AUDIT_ACTIONS } from '../../config/constants.js';
import { sendResetEmail } from '../mailer.js';

const RESET_TTL_MS = env.otp.ttlMinutes * 60 * 1000;

export async function requestPasswordReset({ email, req = null }) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return { sent: true };

  const raw = randomToken(32);
  const hashed = hashToken(raw);

  user.passwordResetToken = hashed;
  user.passwordResetExpires = new Date(Date.now() + RESET_TTL_MS);
  await user.save({ validateBeforeSave: false });

  await auditLog({
    action: AUDIT_ACTIONS.USER_PASSWORD_RESET_REQUEST,
    actorId: user._id,
    actorEmail: user.email,
    req,
    message: 'Password reset requested',
  });

  const baseUrl = (process.env.FRONTEND_URL || env.frontendUrl || 'http://127.0.0.1:5173').replace(/\/$/, '');
  const resetUrl = baseUrl + '/reset-password/' + raw;
  console.log('[requestPasswordReset] RESET URL:', resetUrl);

  try {
    await sendResetEmail({ to: user.email, name: user.name || '', resetUrl });
    console.log('[requestPasswordReset] email sent to', user.email);
  } catch (e) {
    console.error('[requestPasswordReset] email failed:', e?.message || e);
  }

  return {
    sent: true,
    ...(env.isProd ? {} : { resetUrl, token: raw }),
  };
}

export async function resetPasswordWithToken({ token, newPassword, req = null }) {
  if (!token || !newPassword) {
    const err = new Error('Token and new password are required');
    err.statusCode = 400;
    throw err;
  }

  const hashed = hashToken(token);
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    const err = new Error('Invalid or expired reset token');
    err.statusCode = 400;
    throw err;
  }

  user.passwordHash = newPassword;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  await auditLog({
    action: AUDIT_ACTIONS.USER_PASSWORD_RESET,
    actorId: user._id,
    actorEmail: user.email,
    req,
    message: 'Password reset completed',
  });

  return { success: true };
}

export async function changePassword({ userId, oldPassword, newPassword, req = null }) {
  if (!oldPassword || !newPassword) {
    const err = new Error('Old and new password are required');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const ok = await user.comparePassword(oldPassword);
  if (!ok) {
    const err = new Error('Current password is incorrect');
    err.statusCode = 400;
    throw err;
  }

  user.passwordHash = newPassword;
  await user.save();

  await auditLog({
    action: AUDIT_ACTIONS.USER_PASSWORD_RESET,
    actorId: user._id,
    actorEmail: user.email,
    req,
    message: 'Password changed',
  });

  return { success: true };
}
