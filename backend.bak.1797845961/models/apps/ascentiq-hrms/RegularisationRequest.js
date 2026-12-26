import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const regularisationRequestSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },

    date: { type: Date, required: true, index: true },
    dateKey: { type: String, required: true, index: true }, // YYYY-MM-DD

    requestedCheckIn:  { type: String, default: '' },   // 'HH:MM'
    requestedCheckOut: { type: String, default: '' },
    requestedStatus:   {
      type: String,
      enum: ['present', 'absent', 'half_day', 'leave', 'work_from_home', ''],
      default: '',
    },

    reason: { type: String, required: true, trim: true },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },

    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'HrmsUser', default: null },
    reviewedAt: { type: Date, default: null },
    reviewNote: { type: String, default: '' },

    // The attendance record this request modified (if any)
    attendanceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Attendance', default: null },

    isActive:  { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, minimize: false }
);

regularisationRequestSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

regularisationRequestSchema.index({ tenantId: 1, employee: 1, status: 1 });
regularisationRequestSchema.index({ tenantId: 1, dateKey: 1 });
regularisationRequestSchema.index({ tenantId: 1, status: 1, createdAt: -1 });

export const RegularisationRequest = mongoose.model('RegularisationRequest', regularisationRequestSchema);
