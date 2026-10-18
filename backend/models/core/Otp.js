import mongoose from 'mongoose';
import { ALL_OTP_PURPOSES } from '../../config/constants.js';

const otpSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },

    // Delivery target: email or phone
    email: { type: String, lowercase: true, trim: true, index: true, default: null },
    phone: { type: String, trim: true, index: true, default: null },

    // Hashed OTP (never store raw)
    codeHash: { type: String, required: true, index: true },

    purpose: {
      type: String,
      enum: ALL_OTP_PURPOSES,
      required: true,
      index: true,
    },

    // Usage limits
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },

    // Consumed / expired
    consumedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },

    // Context
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

otpSchema.index({ email: 1, purpose: 1, consumedAt: 1 });
otpSchema.index({ phone: 1, purpose: 1, consumedAt: 1 });

otpSchema.methods.isExpired = function () {
  return this.expiresAt < new Date();
};

otpSchema.methods.isConsumed = function () {
  return !!this.consumedAt;
};

otpSchema.methods.isExhausted = function () {
  return this.attempts >= this.maxAttempts;
};

otpSchema.methods.consume = async function () {
  this.consumedAt = new Date();
  await this.save();
};

otpSchema.methods.incrementAttempts = async function () {
  this.attempts += 1;
  await this.save();
};

export const Otp = mongoose.model('Otp', otpSchema);
