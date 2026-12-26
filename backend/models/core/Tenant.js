import mongoose from 'mongoose';
import { ALL_APP_SLUGS } from '../../config/constants.js';

const activeAppSchema = new mongoose.Schema(
  {
    appSlug: { type: String, required: true, index: true },
    status: { type: String, enum: ['active', 'suspended', 'expired'], default: 'active' },
    planSlug: { type: String, default: null },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', default: null },
    activatedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
  },
  { _id: false }
);

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    oldSlugs: { type: [String], default: [], index: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },

    activeApps: { type: [activeAppSchema], default: [] },

    integrations: {
      smtp: {
        mode: { type: String, enum: ["platform", "own"], default: "platform" },
        url: { type: String, default: "" },
        fromEmail: { type: String, default: "" },
        fromName: { type: String, default: "" },
      },
      sftp: {
        mode: { type: String, enum: ["platform", "own"], default: "platform" },
        host: { type: String, default: "" },
        port: { type: Number, default: 22 },
        username: { type: String, default: "" },
        passwordOrKey: { type: String, default: "" },
      },
      storage: {
        mode: { type: String, enum: ["platform", "own"], default: "platform" },
        provider: { type: String, default: "cloudinary" },
        cloudName: { type: String, default: "" },
        apiKey: { type: String, default: "" },
        apiSecret: { type: String, default: "" },
        folder: { type: String, default: "" },
      },
    },
    branding: {
      logoUrl: { type: String, default: '' },
      primaryColor: { type: String, default: '#22C79A' },
      font: { type: String, default: 'Inter' },
    },

    dbMode: { type: String, enum: ['platform', 'byodb'], default: 'platform' },
    dbUriEnc: { type: String, default: '' },
    dbName: { type: String, default: '' },
    dbStatus: { type: String, enum: ['pending', 'ready', 'failed'], default: 'pending' },

    isActive: { type: Boolean, default: true, index: true },
    isHrmsOrg: { type: Boolean, default: false, index: true },
    hrmsPlan: { type: String, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

tenantSchema.methods.hasApp = function (appSlug) {
  return this.activeApps.some((a) => a.appSlug === appSlug && a.status === 'active');
};

tenantSchema.methods.addApp = async function (appSlug, { planSlug = null, subscriptionId = null } = {}) {
  if (this.hasApp(appSlug)) return;
  this.activeApps.push({ appSlug, planSlug, subscriptionId, status: 'active' });
  await this.save();
};

tenantSchema.methods.removeApp = async function (appSlug) {
  this.activeApps = this.activeApps.filter((a) => a.appSlug !== appSlug);
  await this.save();
};

tenantSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) this.where({ deletedAt: null });
  next();
});

export const Tenant = mongoose.model('Tenant', tenantSchema);
