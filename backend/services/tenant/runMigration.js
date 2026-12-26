import mongoose from "mongoose";
import { Tenant } from "../../models/core/Tenant.js";
import { TenantMigration } from "../../models/core/TenantMigration.js";
import { getTenantConnection, closeTenantConnection } from "./tenantDb.js";
import { decryptSecret } from "../../utils/secretCrypto.js";
import { logger } from "../../config/logger.js";

export async function runMigration(jobId) {
  const job = await TenantMigration.findById(jobId);
  if (!job) return;
  job.status = "running";
  job.startedAt = new Date();
  await job.save();

  let destConn;
  try {
    const srcConn = await getTenantConnection(job.tenantId);
    destConn = await mongoose.createConnection(decryptSecret(job.targetUriEnc), { serverSelectionTimeoutMS: 8000 }).asPromise();
    job.targetDbName = destConn.db.databaseName;
    await job.save();

    const collections = await srcConn.db.listCollections().toArray();
    for (const c of collections) {
      if (c.name.startsWith("system.")) continue;
      try {
        const docs = await srcConn.collection(c.name).find({}).toArray();
        if (docs.length > 0) {
          await destConn.collection(c.name).insertMany(docs, { ordered: false });
        }
        job.copied.push({ collection: c.name, count: docs.length });
        job.totalDocs += docs.length;
        await job.save();
      } catch (e) {
        job.errors.push({ collection: c.name, error: e.message });
        await job.save();
      }
    }
    await destConn.close();
    destConn = null;

    if (job.errors.length === 0) {
      await Tenant.updateOne({ _id: job.tenantId }, { $set: { dbMode: "byodb", dbUriEnc: job.targetUriEnc, dbStatus: "ready", dbName: job.targetDbName || "" } });
      await closeTenantConnection(job.tenantId);
      job.status = "done";
    } else {
      job.status = "failed";
    }
  } catch (e) {
    if (destConn) await destConn.close().catch(() => {});
    job.errors.push({ collection: "_global", error: e.message });
    job.status = "failed";
  }
  job.completedAt = new Date();
  await job.save();
  logger.info(`[runMigration] job=${jobId} status=${job.status} docs=${job.totalDocs} errors=${job.errors.length}`);
}
