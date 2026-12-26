import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const leavePolicySchema = new mongoose.Schema(
  {
    sickLeavesPerYear: { type: Number, default: 12 },
    casualLeavesPerYear: { type: Number, default: 12 },
    earnedLeavesPerYear: { type: Number, default: 15 },
    maternityLeavesPerYear: { type: Number, default: 182 },
    paternityLeavesPerYear: { type: Number, default: 15 },
  },
  { _id: false }
);

const salaryDefaultsSchema = new mongoose.Schema(
  {
    basicPercent: { type: Number, default: 50 },       // % of gross
    hraPercent: { type: Number, default: 20 },         // % of basic
    pfPercent: { type: Number, default: 12 },          // % of basic
    esiPercent: { type: Number, default: 0.75 },       // % of gross (if applicable)
    professionalTax: { type: Number, default: 20000 }, // in paise (₹200 default)
  },
  { _id: false }
);

// ════════════════════════════════════════════════════════════════════
//  Payout gateway (RazorpayX credentials — secrets encrypted at rest)
// ════════════════════════════════════════════════════════════════════
const payoutGatewaySchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ['razorpayx', ''], default: '' },
    mode:     { type: String, enum: ['mock', 'test', 'live'], default: 'mock' },
    enabled:  { type: Boolean, default: false },

    // Visible (safe to display)
    keyId:         { type: String, default: '' },
    accountNumber: { type: String, default: '' },

    // Encrypted at rest (AES-256-GCM)
    keySecretEnc:     { type: String, default: '' },
    webhookSecretEnc: { type: String, default: '' },

    // Last connection test
    lastTestedAt:    { type: Date, default: null },
    lastTestStatus:  { type: String, enum: ['ok', 'failed', ''], default: '' },
    lastTestMessage: { type: String, default: '' },
  },
  { _id: false }
);

const hrmsSettingSchema = new mongoose.Schema(
  {
    // Company
    companyName: { type: String, default: '' },
    companyAddress: { type: String, default: '' },
    companyLogo: { type: String, default: '' },
    companyLogoPublicId: { type: String, default: '' },
    companyGstin: { type: String, default: '' },
    companyPan: { type: String, default: '' },
    companyRegNo: { type: String, default: '' },
    companyWebsite: { type: String, default: '' },
    companyPhone: { type: String, default: '' },
    companyEmail: { type: String, default: '' },

    // Work schedule
    workWeek: {
      type: String,
      enum: ['mon-fri', 'mon-sat', 'mon-sun'],
      default: 'mon-fri',
    },
    workingHoursPerDay: { type: Number, default: 8 },
    workingDaysPerMonth: { type: Number, default: 26 },
    officeStartTime: { type: String, default: '09:00' },
    officeEndTime: { type: String, default: '18:00' },
    lateMarkAfterMinutes: { type: Number, default: 15 },

    // Leave policy
    leavePolicy: { type: leavePolicySchema, default: () => ({}) },

    // Salary defaults
    salaryDefaults: { type: salaryDefaultsSchema, default: () => ({}) },

    // Salary slip
    slipPrefix: { type: String, default: 'SLIP' },
    slipFooterNote: { type: String, default: '' },
    showAadharOnSlip: { type: Boolean, default: false },
    showPanOnSlip: { type: Boolean, default: true },
    showBankDetailsOnSlip: { type: Boolean, default: true },

    // Payout gateway (RazorpayX)
    payoutGateway: { type: payoutGatewaySchema, default: () => ({}) },

    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, minimize: false }
);

hrmsSettingSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

// Helper: get or create for tenant
hrmsSettingSchema.statics.getForTenant = async function (tenantId) {
  let doc = await this.findOne({ tenantId });
  if (!doc) {
    doc = await this.create({ tenantId });
  }
  return doc;
};

export const HrmsSetting = mongoose.model('HrmsSetting', hrmsSettingSchema);
