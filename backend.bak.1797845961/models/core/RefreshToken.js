import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, index: true },

    tokenHash: { type: String, required: true, unique: true, index: true },

    tokenFamily: { type: String, required: true, index: true },
    replacedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'RefreshToken', default: null },
    revokedAt: { type: Date, default: null },
    revokedReason: {
      type: String,
      enum: [null, 'rotated', 'logout', 'reuse_detected', 'admin_revoke', 'expired'],
      default: null,
    },

    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

refreshTokenSchema.methods.isValid = function () {
  return !this.revokedAt && this.expiresAt > new Date();
};

refreshTokenSchema.methods.revoke = async function (reason) {
  this.revokedAt = new Date();
  this.revokedReason = reason;
  await this.save();
};

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
