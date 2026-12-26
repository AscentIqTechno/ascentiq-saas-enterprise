import { Router } from "express";
import { verifyAuth } from "../../middleware/auth.js";
import { resolveTenant } from "../../middleware/tenantResolver.js";
import { requireTenantRole } from "../../middleware/requireTenantRole.js";
import { TenantAppConfig } from "../../models/core/TenantAppConfig.js";
import { App } from "../../models/core/App.js";
import { provisionTenantDb } from "../../services/tenant/tenantProvision.js";
import { ok, fail } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

const router = Router();

router.get("/public/published", asyncHandler(async (_req, res) => {
  const configs = await TenantAppConfig.find({ "publishConfig.publishedAt": { $ne: null } })
    .populate("tenantId", "name slug branding isActive")
    .lean();
  const published = configs.filter(c => c.tenantId && c.tenantId.isActive).map(c => ({
    workspaceName: c.publishConfig?.workspaceName || c.tenantId.name,
    workspaceSlug: c.tenantId.slug,
    appSlug: c.appSlug,
    appName: c.content?.appName || c.appSlug,
    logoUrl: c.publishConfig?.logoUrl || c.theme?.logoUrl || c.tenantId.branding?.logoUrl || null,
    primaryColor: c.theme?.primaryColor || c.tenantId.branding?.primaryColor || "#22C79A",
    publishedAt: c.publishConfig.publishedAt,
    publicUrl: `/apps/${c.tenantId.slug}/${c.appSlug}/login`,
  }));
  return ok(res, { apps: published });
}));

router.get("/tenants/current/apps/:appSlug/publish",
  verifyAuth, resolveTenant,
  asyncHandler(async (req, res) => {
    const cfg = await TenantAppConfig.findOne({ tenantId: req.tenant._id, appSlug: req.params.appSlug }).lean();
    return ok(res, { publishConfig: cfg?.publishConfig || null, theme: cfg?.theme || null });
  })
);

router.post("/tenants/current/apps/:appSlug/publish",
  verifyAuth, resolveTenant, requireTenantRole("tenant_admin"),
  asyncHandler(async (req, res) => {
    const { appSlug } = req.params;
    const t = req.tenant;

    // Read config from tenant (Settings) — no body required
    const workspaceName = t.name?.trim();
    const logoUrl = t.branding?.logoUrl;
    const smtp = t.integrations?.smtp || { mode: "platform" };
    const storage = t.integrations?.storage || { mode: "platform" };

    const missing = [];
    if (!workspaceName) missing.push("organization name (Settings → Workspace details)");
    if (!logoUrl) missing.push("logo (Settings → Workspace details)");
    if (smtp.mode === "own" && (!smtp.url || !smtp.fromEmail)) missing.push("SMTP (Settings → SMTP card)");
    if (storage.mode === "own" && (!storage.provider || !storage.apiKey)) missing.push("storage (Settings → File storage)");

    if (missing.length) {
      return fail(res, "Configure these in Settings first: " + missing.join(", "), 400);
    }

    const app = await App.findOne({ slug: appSlug }).lean();
    if (!app) return fail(res, "Unknown app: " + appSlug, 400);

    const cfg = await TenantAppConfig.findOneAndUpdate(
      { tenantId: t._id, appSlug },
      { $set: {
          "publishConfig.workspaceName": workspaceName,
          "publishConfig.logoUrl": logoUrl,
          "publishConfig.publishedAt": new Date(),
          "publishConfig.publishedBy": req.user._id,
          isActive: true,
      }},
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    if (!t.hasApp(appSlug)) await t.addApp(appSlug);

    try { await provisionTenantDb(t._id); }
    catch (e) { console.warn("[publish] provisionTenantDb:", e.message); }

    return ok(res, {
      publishConfig: cfg.publishConfig,
      publicUrl: "/apps/" + t.slug + "/" + appSlug + "/login",
    }, "Published");
  })
);


router.post("/tenants/current/apps/:appSlug/toggle-active",
  verifyAuth, resolveTenant, requireTenantRole("tenant_admin"),
  asyncHandler(async (req, res) => {
    const { appSlug } = req.params;
    const cfg = await TenantAppConfig.findOne({ tenantId: req.tenant._id, appSlug });
    const newState = cfg ? !cfg.isActive : false;
    await TenantAppConfig.findOneAndUpdate(
      { tenantId: req.tenant._id, appSlug },
      { $set: { isActive: newState } },
      { upsert: true }
    );
    return ok(res, { appSlug, isActive: newState }, newState ? "App activated for end users" : "App deactivated — end users blocked");
  })
);


router.get("/tenants/current/apps/published",
  verifyAuth, resolveTenant,
  asyncHandler(async (req, res) => {
    const configs = await TenantAppConfig.find({ tenantId: req.tenant._id, "publishConfig.publishedAt": { $ne: null } }).lean();
    const map = {};
    for (const c of configs) map[c.appSlug] = c;
    const apps = (req.tenant.activeApps || []).map((a) => {
      const cfg = map[a.appSlug];
      return {
        appSlug: a.appSlug,
        appName: cfg?.content?.appName || a.appSlug,
        status: a.status,
        expiresAt: a.expiresAt,
        isActive: cfg ? cfg.isActive !== false : true,
        publishedAt: cfg?.publishConfig?.publishedAt || null,
        publicUrl: "/apps/" + req.tenant.slug + "/" + a.appSlug + "/login",
      };
    }).filter((a) => a.publishedAt);
    return ok(res, { apps });
  })
);

router.delete("/tenants/current/apps/:appSlug/publish",
  verifyAuth, resolveTenant, requireTenantRole("tenant_admin"),
  asyncHandler(async (req, res) => {
    const { appSlug } = req.params;
    await TenantAppConfig.deleteOne({ tenantId: req.tenant._id, appSlug });
    const t = req.tenant;
    const idx = (t.activeApps || []).findIndex((a) => a.appSlug === appSlug);
    if (idx !== -1) {
      t.activeApps[idx].status = "inactive";
      await t.save();
    }
    return ok(res, { appSlug }, "App unpublished");
  })
);

export default router;
