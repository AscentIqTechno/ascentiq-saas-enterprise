import { Router } from "express";
import mongoose from "mongoose";
import { verifyAuth } from "../../middleware/auth.js";
import { resolveTenant } from "../../middleware/tenantResolver.js";
import { requireTenantRole } from "../../middleware/requireTenantRole.js";
import { TenantMigration } from "../../models/core/TenantMigration.js";
import { getTenantConnection } from "../../services/tenant/tenantDb.js";
import { encryptSecret } from "../../utils/secretCrypto.js";
import { runMigration } from "../../services/tenant/runMigration.js";
import { ok, fail } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

const router = Router();

router.get("/tenants/current/db-mode", verifyAuth, resolveTenant, asyncHandler(async (req, res) => {
  const t = req.tenant;
  return ok(res, { dbMode: t.dbMode || "platform", dbStatus: t.dbStatus || "ready", hasUri: Boolean(t.dbUriEnc), dbName: t.dbName || null });
}));

router.post("/tenants/current/db-mode/test", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  const { mongoUrl } = req.body || {};
  if (!mongoUrl || !/^mongodb(\+srv)?:\/\//.test(mongoUrl)) return fail(res, "Valid MongoDB URL required", 400);
  if (req.tenant.dbMode === "byodb") return fail(res, "Already using your own MongoDB", 403);
  try {
    const tc = await mongoose.createConnection(mongoUrl, { serverSelectionTimeoutMS: 6000 }).asPromise();
    await tc.db.admin().ping();
    const dbName = tc.db.databaseName;
    const existing = await tc.db.listCollections().toArray();
    await tc.close();
    return ok(res, { ok: true, dbName, existingCollections: existing.map(c => c.name) });
  } catch (e) { return fail(res, "Cannot connect: " + e.message, 400); }
}));

router.post("/tenants/current/db-mode/preview", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  if (req.tenant.dbMode === "byodb") return fail(res, "Already using your own MongoDB", 403);
  const srcConn = await getTenantConnection(req.tenant._id);
  const cs = await srcConn.db.listCollections().toArray();
  const counts = {}; let total = 0;
  for (const c of cs) {
    if (c.name.startsWith("system.")) continue;
    const n = await srcConn.collection(c.name).countDocuments();
    counts[c.name] = n; total += n;
  }
  return ok(res, { counts, total });
}));

router.post("/tenants/current/db-mode/migrate", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  const { mongoUrl } = req.body || {};
  if (!mongoUrl || !/^mongodb(\+srv)?:\/\//.test(mongoUrl)) return fail(res, "Valid MongoDB URL required", 400);
  if (req.tenant.dbMode === "byodb") return fail(res, "Already using your own MongoDB", 403);
  try {
    const tc = await mongoose.createConnection(mongoUrl, { serverSelectionTimeoutMS: 6000 }).asPromise();
    await tc.db.admin().ping();
    await tc.close();
  } catch (e) { return fail(res, "Cannot connect: " + e.message, 400); }
  const job = await TenantMigration.create({
    tenantId: req.tenant._id,
    fromDbMode: req.tenant.dbMode || "platform",
    targetUriEnc: encryptSecret(mongoUrl),
    requestedBy: req.user._id,
  });
  setImmediate(() => runMigration(job._id).catch(e => console.error("[runMigration]", e.message)));
  return ok(res, { jobId: job._id.toString() }, "Migration started");
}));

router.get("/tenants/current/db-mode/migrate/:jobId", verifyAuth, resolveTenant, asyncHandler(async (req, res) => {
  const job = await TenantMigration.findOne({ _id: req.params.jobId, tenantId: req.tenant._id }).lean();
  if (!job) return fail(res, "Job not found", 404);
  return ok(res, { status: job.status, copied: job.copied, totalDocs: job.totalDocs, errors: job.errors, startedAt: job.startedAt, completedAt: job.completedAt });
}));

export default router;
