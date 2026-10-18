import mongoose from 'mongoose';
import { PAYMENT_GATEWAYS, PAYMENT_STATUS } from '../../config/constants.js';

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', default: null },

    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },

    gateway: { type: String, enum: PAYMENT_GATEWAYS, required: true },
    gatewayPaymentId: { type: String, index: true },
    gatewayOrderId: { type: String },
    gatewaySignature: { type: String },

    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: 'created',
      index: true,
    },

    method: { type: String, default: null },
    description: { type: String, default: '' },

    raw: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
