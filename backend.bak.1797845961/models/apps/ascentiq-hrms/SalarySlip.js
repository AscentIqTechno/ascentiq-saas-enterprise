import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const earningsSchema = new mongoose.Schema(
  {
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    conveyance: { type: Number, default: 0 },
    medicalAllowance: { type: Number, default: 0 },
    specialAllowance: { type: Number, default: 0 },
    otherAllowances: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    incentive: { type: Number, default: 0 },
    overtimePay: { type: Number, default: 0 },
    grossEarnings: { type: Number, default: 0 },
  },
  { _id: false }
);

const deductionsSchema = new mongoose.Schema(
  {
    pf: { type: Number, default: 0 },
    esi: { type: Number, default: 0 },
    professionalTax: { type: Number, default: 0 },
    incomeTax: { type: Number, default: 0 },
    loanDeduction: { type: Number, default: 0 },
    advanceDeduction: { type: Number, default: 0 },
    absentDeduction: { type: Number, default: 0 },
    otherDeductions: { type: Number, default: 0 },
    totalDeductions: { type: Number, default: 0 },
  },
  { _id: false }
);

const salarySlipSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    payroll: { type: mongoose.Schema.Types.ObjectId, ref: 'Payroll', default: null, index: true },

    month: { type: String, required: true, index: true },     // 'YYYY-MM'
    monthLabel: { type: String, default: '' },
    slipNumber: { type: String, required: true, index: true }, // SLIP-2026-10-001

    // Employee snapshot (frozen at generation time)
    employeeSnapshot: {
      employeeId: { type: String, default: '' },
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      designation: { type: String, default: '' },
      department: { type: String, default: '' },
      dateOfJoining: { type: Date, default: null },
      panNumber: { type: String, default: '' },
      pfNumber: { type: String, default: '' },
      bankDetails: { type: mongoose.Schema.Types.Mixed, default: {} },
    },

    // Attendance summary
    attendance: {
      workingDays: { type: Number, default: 0 },
      presentDays: { type: Number, default: 0 },
      absentDays: { type: Number, default: 0 },
      leaveDays: { type: Number, default: 0 },
      halfDays: { type: Number, default: 0 },
      holidays: { type: Number, default: 0 },
      overtimeHours: { type: Number, default: 0 },
    },

    // Salary
    earnings: { type: earningsSchema, default: () => ({}) },
    deductions: { type: deductionsSchema, default: () => ({}) },
    netPay: { type: Number, default: 0, min: 0 },
    netPayInWords: { type: String, default: '' },

    // Payment
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending',
      index: true,
    },
    paidAt: { type: Date, default: null },
    paidVia: { type: String, enum: ['bank_transfer', 'cash', 'cheque', ''], default: '' },
    transactionId: { type: String, default: '' },

    // ── RazorpayX payout tracking ─────────────────────────────
    payoutStatus:      { type: String, enum: ['', 'initiated', 'processing', 'paid', 'failed', 'reversed'], default: '', index: true },
    payoutId:          { type: String, default: '' },
    payoutMode:        { type: String, default: '' },
    payoutError:       { type: String, default: '' },
    payoutInitiatedAt: { type: Date, default: null },
    payoutCompletedAt: { type: Date, default: null },

    // PDF
    pdfUrl: { type: String, default: '' },
    generatedAt: { type: Date, default: Date.now },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    emailedAt: { type: Date, default: null },

    notes: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, minimize: false }
);

salarySlipSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

salarySlipSchema.index({ tenantId: 1, slipNumber: 1 }, { unique: true });
salarySlipSchema.index({ tenantId: 1, employee: 1, month: 1 });
salarySlipSchema.index({ tenantId: 1, month: 1 });

export const SalarySlip = mongoose.model('SalarySlip', salarySlipSchema);
