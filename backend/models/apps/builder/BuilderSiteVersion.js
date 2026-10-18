import mongoose from 'mongoose';

const builderSiteVersionSchema = new mongoose.Schema(
  {
    siteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true, index: true },
    version: { type: Number, required: true },

    content: { type: mongoose.Schema.Types.Mixed, default: {} },
    theme: { type: mongoose.Schema.Types.Mixed, default: {} },
    framework: { type: String, required: true },
    designTemplate: { type: String, required: true },

    filesPath: { type: String, required: true },
    zipPath: { type: String, required: true },
    fileCount: { type: Number, default: 0 },
    sizeBytes: { type: Number, default: 0 },

    status: { type: String, enum: ['generating', 'ready', 'failed'], default: 'ready' },
    error: { type: String, default: '' },

    generatedAt: { type: Date, default: Date.now },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changelog: { type: String, default: '' },
  },
  { timestamps: true }
);

builderSiteVersionSchema.index({ siteId: 1, version: -1 }, { unique: true });

export const BuilderSiteVersion = mongoose.model('BuilderSiteVersion', builderSiteVersionSchema);
