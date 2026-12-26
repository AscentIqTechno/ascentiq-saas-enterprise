import mongoose from 'mongoose';
import { ALL_APP_SLUGS } from '../../config/constants.js';

const tenantAppConfigSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    appSlug: { type: String, enum: ALL_APP_SLUGS, required: true, index: true },

    theme: {
      primaryColor: { type: String, default: null },
      secondaryColor: { type: String, default: null },
      font: { type: String, default: null },
      logoUrl: { type: String, default: null },
      mode: { type: String, enum: ['light', 'dark', 'auto'], default: 'auto' },
    },

    content: {
      appName: { type: String, default: null },
      tagline: { type: String, default: null },
      welcomeMessage: { type: String, default: null },
      custom: { type: mongoose.Schema.Types.Mixed, default: {} },
    },

    isActive: { type: Boolean, default: true },

    publishConfig: {
      workspaceName: { type: String, default: null },
      sftp: {
        host: { type: String, default: null },
        port: { type: Number, default: null },
        username: { type: String, default: null },
        passwordOrKey: { type: String, default: null },
      },
      smtp: {
        url: { type: String, default: null },
        fromEmail: { type: String, default: null },
        fromName: { type: String, default: null },
      },
      storage: {
        provider: { type: String, enum: ["cloudinary", "s3", "local"], default: "cloudinary" },
        cloudName: { type: String, default: null },
        apiKey: { type: String, default: null },
        apiSecret: { type: String, default: null },
        folder: { type: String, default: null },
      },
      logoUrl: { type: String, default: null },
      publishedAt: { type: Date, default: null },
      publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    },
  },
  { timestamps: true }
);

tenantAppConfigSchema.index({ tenantId: 1, appSlug: 1 }, { unique: true });

export const TenantAppConfig = mongoose.model('TenantAppConfig', tenantAppConfigSchema);
