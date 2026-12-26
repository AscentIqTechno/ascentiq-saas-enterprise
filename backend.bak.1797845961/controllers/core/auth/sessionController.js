import { listUserSessions, countActiveSessions, endSession, endAllUserSessions } from '../../../services/auth/index.js';
import { ok } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await listUserSessions(req.user._id);
  const count = await countActiveSessions(req.user._id);
  return ok(res, { sessions, count });
});

export const revokeSession = asyncHandler(async (req, res) => {
  await endSession(req.params.sessionId, 'admin_revoke');
  return ok(res, { success: true }, 'Session revoked');
});

export const revokeAllSessions = asyncHandler(async (req, res) => {
  await endAllUserSessions(req.user._id, 'logout_all');
  return ok(res, { success: true }, 'All sessions revoked');
});
