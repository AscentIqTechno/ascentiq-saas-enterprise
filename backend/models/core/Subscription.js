import mongoose from 'mongoose';
import { SUBSCRIPTION_STATUS, PAYMENT_GATEWAYS } from '../../config/constants.js';

const subscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null, index: true },

    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: false },
    productSlug: { type: String, required: true, index: true },

    status: {
      type: String,
      enum: Object.values(SUBSCRIPTION_STATUS),
      default: 'active',
      index: true,
    },

    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: { type: Date, required: true },

    trialStart: { type: Date, default: null },
    trialEnd: { type: Date, default: null },

    canceledAt: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false },

    gateway: { type: String, enum: PAYMENT_GATEWAYS, default: 'manual' },
    gatewaySubscriptionId: { type: String, default: null, index: true },

    priceSnapshot: {
      price: Number,
      currency: String,
      interval: String,
    },

    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

subscriptionSchema.index({ userId: 1, productSlug: 1, status: 1 });

subscriptionSchema.methods.isActive = function () {
  return ['active', 'trialing'].includes(this.status) && this.currentPeriodEnd > new Date();
};

export const Subscription = mongoose.model('Subscription', subscriptionSchema);
