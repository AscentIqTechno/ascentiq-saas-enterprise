import mongoose from "mongoose";

const tenantMigrationSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  fromDbMode: { type: String, enum: ["platform", "byodb"], default: "platform" },
  targetDbName: { type: String, default: null },
  targetUriEnc: { type: String, required: true },
  status: { type: String, enum: ["pending", "running", "done", "failed"], default: "pending", index: true },
  copied: [{ collection: String, count: Number }],
  totalDocs: { type: Number, default: 0 },
  errors: [{ collection: String, error: String }],
  startedAt: Date,
  completedAt: Date,
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export const TenantMigration = mongoose.model("TenantMigration", tenantMigrationSchema);
