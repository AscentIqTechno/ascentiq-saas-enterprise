import { User } from '../../../models/core/User.js';
import { Tenant } from '../../../models/core/Tenant.js';
import {
  signAccessToken, startSession, issueRefreshToken,
  verifyRefreshToken, rotateRefreshToken, revokeSessionFamily,
  resolveSession, endSession,
} from '../../../services/auth/index.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { AUDIT_ACTIONS } from '../../../config/constants.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    await auditLog({ action: AUDIT_ACTIONS.USER_LOGIN_FAILED, actorEmail: email, status: 'failure', req, message: 'Unknown email' });
    return fail(res, 'Invalid email or password', 401);
  }
  if (user.isLocked) return fail(res, 'Account temporarily locked. Try again later.', 423);
  if (!user.isActive) return fail(res, 'Account is inactive', 403);

  const match = await user.comparePassword(password);
  if (!match) {
    await user.registerFailedLogin();
    await auditLog({ action: AUDIT_ACTIONS.USER_LOGIN_FAILED, actorId: user._id, actorEmail: user.email, status: 'failure', req, message: 'Bad password' });
    return fail(res, 'Invalid email or password', 401);
  }

  await user.registerSuccessfulLogin(req.ip);
  const { raw: sessionToken, session } = await startSession({ userId: user._id, req });
  const { raw: refreshToken } = await issueRefreshToken({ userId: user._id, sessionId: session._id });
  const accessToken = signAccessToken(user);

  await auditLog({ action: AUDIT_ACTIONS.USER_LOGIN, actorId: user._id, actorEmail: user.email, tenantId: user.activeTenantId, req, message: 'Login' });

  return ok(res, { user: user.toPublicJSON(), accessToken, refreshToken, sessionToken }, 'Login successful');
});

export const me = asyncHandler(async (req, res) => {
  const tenant = req.user.activeTenantId ? await Tenant.findById(req.user.activeTenantId) : null;
  return ok(res, { user: req.user.toPublicJSON(), tenant });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const result = await verifyRefreshToken(refreshToken);
  if (!result.ok) {
    if (result.reason === 'reuse_detected' && result.doc) {
      await revokeSessionFamily(result.doc.sessionId, 'reuse_detected');
      return fail(res, 'Session compromised. Please log in again.', 401);
    }
    return fail(res, 'Invalid or expired refresh token', 401);
  }
  const user = await User.findById(result.doc.userId);
  if (!user || !user.isActive) return fail(res, 'User not found', 401);
  const { raw: newRefreshToken } = await rotateRefreshToken(result.doc);
  const accessToken = signAccessToken(user);
  return ok(res, { accessToken, refreshToken: newRefreshToken }, 'Token refreshed');
});

export const logout = asyncHandler(async (req, res) => {
  const sessionToken = req.headers['x-session-token'] || req.body?.sessionToken;
  if (sessionToken) {
    const session = await resolveSession(sessionToken);
    if (session) await endSession(session._id, 'logout');
  }
  await auditLog({ action: AUDIT_ACTIONS.USER_LOGOUT, actorId: req.user?._id, actorEmail: req.user?.email, req, message: 'Logout' });
  return ok(res, null, 'Logged out');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name','phone','avatar','locale','timezone'];
  for (const k of allowed) if (k in req.body) req.user[k] = req.body[k];
  req.user.updatedBy = req.user._id;
  await req.user.save();
  await auditLog({ action: AUDIT_ACTIONS.USER_UPDATED, actorId: req.user._id, actorEmail: req.user.email, req, changes: req.body, message: 'Profile updated' });
  return ok(res, { user: req.user.toPublicJSON() }, 'Profile updated');
});
