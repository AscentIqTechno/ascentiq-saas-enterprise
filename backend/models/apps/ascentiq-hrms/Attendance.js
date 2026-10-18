import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const attendanceSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    date: { type: Date, required: true, index: true },
    dateKey: { type: String, required: true, index: true }, // 'YYYY-MM-DD' for fast queries

    status: {
      type: String,
      enum: ['present', 'absent', 'half_day', 'leave', 'holiday', 'weekend', 'work_from_home'],
      default: 'present',
      index: true,
    },

    checkIn: { type: String, default: '' },   // 'HH:MM' format
    checkOut: { type: String, default: '' },
    workHours: { type: Number, default: 0, min: 0 },
    overtimeHours: { type: Number, default: 0, min: 0 },

    lateMark: { type: Boolean, default: false },
    earlyLeave: { type: Boolean, default: false },

    notes: { type: String, default: '' },

    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, minimize: false }
);

attendanceSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

attendanceSchema.index({ tenantId: 1, employee: 1, dateKey: 1 }, { unique: true });
attendanceSchema.index({ tenantId: 1, dateKey: 1 });
attendanceSchema.index({ tenantId: 1, employee: 1, date: -1 });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
