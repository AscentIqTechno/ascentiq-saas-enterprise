import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },

    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' },
    device: { type: String, default: '' },
    os: { type: String, default: '' },
    browser: { type: String, default: '' },

    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    revokedAt: { type: Date, default: null },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

sessionSchema.index({ userId: 1, revokedAt: 1 });

sessionSchema.methods.isValid = function () {
  return !this.revokedAt && this.expiresAt > new Date();
};

sessionSchema.methods.revoke = async function () {
  this.revokedAt = new Date();
  await this.save();
};

export const Session = mongoose.model('Session', sessionSchema);
