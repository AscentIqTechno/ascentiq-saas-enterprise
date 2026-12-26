import { Session } from '../../models/core/Session.js';
import { RefreshToken } from '../../models/core/RefreshToken.js';
import { createSession, verifySession, revokeSessionFamily } from './tokenService.js';
import { logger } from '../../config/logger.js';

export async function startSession({ userId, req, device = {} }) {
  return createSession({ userId, req, device });
}

export async function resolveSession(rawToken) {
  return verifySession(rawToken);
}

export async function endSession(sessionId, reason = 'logout') {
  await revokeSessionFamily(sessionId, reason);
  logger.debug(`Session ${sessionId} revoked (${reason})`);
}

export async function endAllUserSessions(userId, reason = 'logout_all') {
  await Session.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { revokedAt: new Date(), revokedReason: reason }
  );
}

export async function listUserSessions(userId) {
  return Session.find({ userId, revokedAt: null })
    .sort({ lastSeenAt: -1 })
    .select('userAgent ip device os browser lastSeenAt createdAt expiresAt')
    .lean();
}

export async function countActiveSessions(userId) {
  return Session.countDocuments({ userId, revokedAt: null, expiresAt: { $gt: new Date() } });
}
