import { asyncHandler } from "../utils/asyncHandler.js";
import { fail } from "../utils/apiResponse.js";
import { Tenant } from "../models/core/Tenant.js";

export const enforceSubscription = (appSlug) =>
  asyncHandler(async (req, res, next) => {
    console.log("Enforcing subscription for appSlug:", appSlug);
    const tenantId =
      req.tenant?._id ||
      req.user?.activeTenantId ||
      req.user?.tenantId;

    if (!tenantId) return fail(res, "No active tenant", 400);

    const tenant = await Tenant.findById(tenantId);
    if (!tenant) return fail(res, "Tenant not found", 404);

    const activeApp = tenant.activeApps?.find(
      (app) => app.appSlug === appSlug && app.status === "active"
    );

    if (!activeApp) {
      return fail(
        res,
        "Subscription required for this app. Please subscribe from your Workspace Billing page.",
        402,
        { code: "SUBSCRIPTION_REQUIRED", appSlug }
      );
    }

    req.tenant = tenant;
    req.activeApp = activeApp;
    next();
  });