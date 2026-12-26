import { asyncHandler } from "../utils/asyncHandler.js";
import { fail } from "../utils/apiResponse.js";
import { Tenant } from "../models/core/Tenant.js";
import { TenantAppConfig } from "../models/core/TenantAppConfig.js";

export const enforceSubscription = (appSlug) =>
  asyncHandler(async (req, res, next) => {
    const tenantId =
      req.tenant?._id ||
      req.user?.activeTenantId ||
      req.user?.tenantId;

    if (!tenantId) return fail(res, "No active tenant", 400);

    const tenant = await Tenant.findById(tenantId);
    if (!tenant) return fail(res, "Tenant not found", 404);
    if (!tenant.isActive) {
      return fail(res, "Workspace is deactivated", 403, { code: "TENANT_INACTIVE" });
    }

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

    if (activeApp.expiresAt && new Date(activeApp.expiresAt) < new Date()) {
      return fail(
        res,
        "Subscription for this app has expired. Please renew in Billing.",
        402,
        { code: "SUBSCRIPTION_EXPIRED", appSlug }
      );
    }

    const cfg = await TenantAppConfig.findOne({
      tenantId: tenant._id,
      appSlug,
    }).lean();
    if (cfg && cfg.isActive === false) {
      return fail(res, "This app has been disabled by your workspace admin", 403, {
        code: "APP_DISABLED",
      });
    }

    req.tenant = tenant;
    req.activeApp = activeApp;
    next();
  });
