import { asyncHandler } from '../utils/asyncHandler.js';
import { fail } from '../utils/apiResponse.js';
import { tenantHasAppAccess } from '../services/subscription/subscriptionService.js';

/**
 * Middleware factory — requires tenant to have access to a specific app.
 * If freeMode ON → always passes.
 *
 * Accepts tenant id from any of:
 *   - req.tenant._id           (populated by a resolveTenant middleware)
 *   - req.user.activeTenantId  (platform / admin tokens)
 *   - req.user.tenantId        (HRMS app tokens, see signHrmsToken)
 */
export const enforceSubscription = (appSlug) =>
  asyncHandler(async (req, res, next) => {
    const tenantId =
      req.tenant?._id ||
      req.user?.activeTenantId ||
      req.user?.tenantId;

    if (!tenantId) return fail(res, 'No active tenant', 400);

    const hasAccess = await tenantHasAppAccess(tenantId, appSlug);
    if (!hasAccess) {
      return fail(
        res,
        `Subscription required for ${appSlug}. Start a trial or pay to continue.`,
        402,
        { code: 'SUBSCRIPTION_REQUIRED', appSlug }
      );
    }
    next();
  });
