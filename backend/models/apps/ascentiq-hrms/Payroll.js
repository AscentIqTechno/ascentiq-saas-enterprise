import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const payrollSchema = new mongoose.Schema(
  {
    month: { type: String, required: true, index: true },   // 'YYYY-MM' e.g. '2026-10'
    monthLabel: { type: String, default: '' },               // 'October 2026'

    status: {
      type: String,
      enum: ['draft', 'processing', 'approved', 'paid', 'cancelled'],
      default: 'draft',
      index: true,
    },

    employeeCount: { type: Number, default: 0 },
    totalGross: { type: Number, default: 0, min: 0 },
    totalDeductions: { type: Number, default: 0, min: 0 },
    totalNet: { type: Number, default: 0, min: 0 },

    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    processedAt: { type: Date, default: null },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },

    notes: { type: String, default: '' },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, minimize: false }
);

payrollSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

payrollSchema.index({ tenantId: 1, month: 1 }, { unique: true });

export const Payroll = mongoose.model('Payroll', payrollSchema);
