import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const leaveRequestSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },

    leaveType: {
      type: String,
      enum: ['sick', 'casual', 'earned', 'maternity', 'paternity', 'unpaid', 'compensatory'],
      required: true,
      index: true,
    },

    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 0.5 },

    reason: { type: String, default: '' },
    documents: { type: [String], default: [] },   // Cloudinary URLs

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },

    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: '' },

    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, minimize: false }
);

leaveRequestSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

leaveRequestSchema.index({ tenantId: 1, employee: 1, status: 1 });
leaveRequestSchema.index({ tenantId: 1, fromDate: 1 });

export const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);
