import mongoose from 'mongoose';

const platformSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true, index: true },
    freeMode: { type: Boolean, default: false },
    subscriptionsEnabled: { type: Boolean, default: true },
    signupOpen: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    trialDays: { type: Number, default: 14, min: 0, max: 90 },
    platformName: { type: String, default: 'AscentIQ' },
    tagline: { type: String, default: 'Complete IT Hub Solution' },
    storage: { type: mongoose.Schema.Types.Mixed, default: {} },
    payments: { type: mongoose.Schema.Types.Mixed, default: {} },
    announcement: {
      enabled: { type: Boolean, default: false },
      message: { type: String, default: '' },
      type: { type: String, enum: ['info', 'warning', 'success'], default: 'info' },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

platformSettingSchema.statics.getGlobal = async function () {
  let doc = await this.findOne({ key: 'global' });
  if (!doc) doc = await this.create({ key: 'global' });
  return doc;
};

export const PlatformSetting = mongoose.model('PlatformSetting', platformSettingSchema);
