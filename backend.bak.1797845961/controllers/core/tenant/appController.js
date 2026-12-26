import { log as auditLog } from '../../../services/audit/index.js';
import { getAppMeta, getAllApps } from '../../../config/appRegistry.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { AUDIT_ACTIONS } from '../../../config/constants.js';

export const listAvailableApps = asyncHandler(async (_req, res) => {
  return ok(res, { apps: getAllApps() });
});

export const listTenantApps = asyncHandler(async (req, res) => {
  const apps = req.tenant.activeApps.map((a) => ({
    ...a.toObject?.() ?? a,
    meta: getAppMeta(a.appSlug),
  }));
  return ok(res, { apps });
});

export const activateApp = asyncHandler(async (req, res) => {
  const { appSlug, planSlug = null } = req.body;

  if (!getAppMeta(appSlug)) return fail(res, `Unknown app: ${appSlug}`, 400);

  if (req.tenant.hasApp(appSlug)) {
    return fail(res, 'App already active for this tenant', 409);
  }

  await req.tenant.addApp(appSlug, { planSlug });

  await auditLog({
    action: AUDIT_ACTIONS.TENANT_APP_ACTIVATED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    req,
    meta: { appSlug, planSlug },
    message: `App activated: ${appSlug}`,
  });

  return ok(res, { tenant: req.tenant }, 'App activated', 201);
});

export const deactivateApp = asyncHandler(async (req, res) => {
  const { appSlug } = req.params;

  if (!req.tenant.hasApp(appSlug)) return fail(res, 'App not active', 404);

  await req.tenant.removeApp(appSlug);

  await auditLog({
    action: AUDIT_ACTIONS.TENANT_APP_DEACTIVATED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    req,
    meta: { appSlug },
    message: `App deactivated: ${appSlug}`,
  });

  return ok(res, { tenant: req.tenant }, 'App deactivated');
});
