import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { JWT_TYPES } from '../../config/constants.js';
import { randomToken, hashToken, tokenFamilyId } from '../../utils/crypto.js';
import { Session } from '../../models/core/Session.js';
import { RefreshToken } from '../../models/core/RefreshToken.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      type: JWT_TYPES.ACCESS,
      platformRole: user.platformRole,
      activeTenantId: user.activeTenantId ? user.activeTenantId.toString() : null,
    },
    env.jwtSecret,
    { expiresIn: env.accessTokenTtl }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export async function createSession({ userId, req, device = {} }) {
  const raw = randomToken(48);
  const hashed = hashToken(raw);

  const session = await Session.create({
    userId,
    tokenHash: hashed,
    userAgent: req?.headers?.['user-agent'] || '',
    ip: req?.ip || '',
    device: device.device || '',
    os: device.os || '',
    browser: device.browser || '',
    expiresAt: new Date(Date.now() + env.sessionTtlDays * MS_PER_DAY),
  });

  return { raw, session };
}

export async function verifySession(raw) {
  if (!raw) return null;
  const hashed = hashToken(raw);
  const session = await Session.findOne({ tokenHash: hashed });
  if (!session || !session.isValid()) return null;
  session.lastSeenAt = new Date();
  await session.save({ validateBeforeSave: false });
  return session;
}

export async function issueRefreshToken({ userId, sessionId, family }) {
  const raw = randomToken(48);
  const hashed = hashToken(raw);

  const doc = await RefreshToken.create({
    userId,
    sessionId,
    tokenHash: hashed,
    tokenFamily: family || tokenFamilyId(),
    expiresAt: new Date(Date.now() + env.refreshTokenTtlDays * MS_PER_DAY),
  });

  return { raw, doc };
}

export async function verifyRefreshToken(raw) {
  if (!raw) return { ok: false, reason: 'missing' };

  const hashed = hashToken(raw);
  const doc = await RefreshToken.findOne({ tokenHash: hashed });
  if (!doc) return { ok: false, reason: 'not_found' };

  if (doc.revokedAt) {
    return { ok: false, reason: doc.revokedReason || 'revoked', doc };
  }

  if (doc.expiresAt < new Date()) {
    await doc.revoke('expired');
    return { ok: false, reason: 'expired', doc };
  }

  return { ok: true, doc };
}

export async function rotateRefreshToken(oldDoc) {
  await oldDoc.revoke('rotated');

  const { raw, doc } = await issueRefreshToken({
    userId: oldDoc.userId,
    sessionId: oldDoc.sessionId,
    family: oldDoc.tokenFamily,
  });

  oldDoc.replacedBy = doc._id;
  await oldDoc.save({ validateBeforeSave: false });

  return { raw, doc };
}

export async function revokeSessionFamily(sessionId, reason = 'admin_revoke') {
  await Session.findByIdAndUpdate(sessionId, { revokedAt: new Date() });
  await RefreshToken.updateMany(
    { sessionId, revokedAt: null },
    { revokedAt: new Date(), revokedReason: reason }
  );
}

export async function revokeAllUserSessions(userId, reason = 'admin_revoke') {
  await Session.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { revokedAt: new Date(), revokedReason: reason }
  );
}
