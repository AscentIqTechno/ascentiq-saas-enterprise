import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { User } from '../../../models/core/User.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { AUDIT_ACTIONS } from '../../../config/constants.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'timezone', 'avatar', 'locale'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (Object.keys(updates).length === 0) return fail(res, 'No valid fields to update', 400);

  const user = await User.findById(req.user._id);
  if (!user) return fail(res, 'User not found', 404);

  Object.assign(user, updates);
  user.updatedBy = req.user._id;
  await user.save();

  await auditLog({
    action: AUDIT_ACTIONS.USER_UPDATED,
    actorId: user._id, actorEmail: user.email,
    entity: 'User', entityId: user._id,
    changes: updates, req, message: 'Profile updated',
  });

  return ok(res, { user: user.toPublicJSON() }, 'Profile updated');
});


export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return fail(res, 'User not found', 404);
  if (user.isMaster()) return fail(res, 'Master admin cannot delete own account', 403);

  await user.softDelete(req.user._id);

  await auditLog({
    action: AUDIT_ACTIONS.USER_DELETED,
    actorId: user._id, actorEmail: user.email,
    req, message: 'User deleted own account',
  });

  return ok(res, null, 'Account deleted');
});
