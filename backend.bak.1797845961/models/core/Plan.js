import mongoose from 'mongoose';
import { PLAN_INTERVALS } from '../../config/constants.js';

const planSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    productSlug: { type: String, required: true, index: true },

    name: { type: String, required: true },
    description: { type: String, default: '' },

    price: { type: Number, required: true, default: 0, min: 0 },
    currency: { type: String, default: 'INR' },
    interval: { type: String, enum: PLAN_INTERVALS, default: 'month' },

    gatewayPlanIds: {
      razorpay: { type: String, default: null },
      stripe: { type: String, default: null },
      paypal: { type: String, default: null },
    },

    features: { type: [String], default: [] },

    limits: {
      sites: { type: Number, default: 1 },
      products: { type: Number, default: 100 },
      storageMb: { type: Number, default: 500 },
      teamMembers: { type: Number, default: 1 },
    },

    trialDays: { type: Number, default: 0 },
    isPopular: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    translations: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

planSchema.index({ productSlug: 1, sortOrder: 1 });

export const Plan = mongoose.model('Plan', planSchema);
