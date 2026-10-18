import { getSettings, updateSettings } from '../../../services/platform/index.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { ok } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';

export const getPlatformSettings = asyncHandler(async (_req, res) => {
  const settings = await getSettings({ useCache: false });
  return ok(res, { settings });
});

export const updatePlatformSettings = asyncHandler(async (req, res) => {
  const updated = await updateSettings(req.body, req.user._id);

  await auditLog({
    action: 'platform.settings_updated',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    changes: req.body,
    message: 'Platform settings updated',
  });

  return ok(res, { settings: updated }, 'Settings updated');
});
