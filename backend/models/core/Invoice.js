import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },

    amount: { type: Number, required: true },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    currency: { type: String, default: 'INR' },

    status: { type: String, enum: ['draft', 'issued', 'paid', 'void', 'refunded'], default: 'draft', index: true },

    issuedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    dueAt: { type: Date, default: null },

    lineItems: [
      {
        description: String,
        quantity: { type: Number, default: 1 },
        unitPrice: Number,
        amount: Number,
        _id: false,
      },
    ],

    pdfUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model('Invoice', invoiceSchema);
