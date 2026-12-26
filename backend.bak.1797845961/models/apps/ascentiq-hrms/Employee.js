import mongoose from 'mongoose';
import { tenantPlugin } from '../../plugins/tenantPlugin.js';

const addressSchema = new mongoose.Schema(
  {
    line1: { type: String, default: '' },
    line2: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' },
    country: { type: String, default: 'India' },
  },
  { _id: false }
);

const bankDetailsSchema = new mongoose.Schema(
  {
    accountNumber: { type: String, default: '' },
    ifsc: { type: String, default: '' },
    bankName: { type: String, default: '' },
    branchName: { type: String, default: '' },
    accountHolder: { type: String, default: '' },
    accountType: { type: String, enum: ['savings', 'current'], default: 'savings' },
  },
  { _id: false }
);


const educationEntrySchema = new mongoose.Schema(
  {
    degree: { type: String, default: '' },
    institution: { type: String, default: '' },
    fieldOfStudy: { type: String, default: '' },
    startYear: { type: Number, default: null },
    endYear: { type: Number, default: null },
    grade: { type: String, default: '' },
  },
  { _id: false }
);

const emergencyContactSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    relationship: { type: String, default: '' },
    phone: { type: String, default: '' },
  },
  { _id: false }
);

const salarySchema = new mongoose.Schema(
  {
    // Earnings (in paise)
    basic: { type: Number, default: 0, min: 0 },
    hra: { type: Number, default: 0, min: 0 },
    conveyance: { type: Number, default: 0, min: 0 },
    medicalAllowance: { type: Number, default: 0, min: 0 },
    specialAllowance: { type: Number, default: 0, min: 0 },
    otherAllowances: { type: Number, default: 0, min: 0 },
    bonus: { type: Number, default: 0, min: 0 },
    incentive: { type: Number, default: 0, min: 0 },

    // Deductions
    pf: { type: Number, default: 0, min: 0 },
    esi: { type: Number, default: 0, min: 0 },
    professionalTax: { type: Number, default: 0, min: 0 },
    incomeTax: { type: Number, default: 0, min: 0 },
    loanDeduction: { type: Number, default: 0, min: 0 },
    advanceDeduction: { type: Number, default: 0, min: 0 },
    otherDeductions: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const employeeSchema = new mongoose.Schema(
  {
    // Identity
    employeeId: { type: String, required: true, trim: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, default: '', trim: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    dateOfBirth: { type: Date, default: null },
    gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
    maritalStatus: { type: String, enum: ['single', 'married', 'divorced', 'widowed', ''], default: '' },
    profileImage: { type: String, default: '' },

    // Address
    address: { type: addressSchema, default: () => ({}) },

    // Job
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null, index: true },
    designation: { type: String, default: '' },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
    reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
    dateOfJoining: { type: Date, default: null, index: true },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'intern'],
      default: 'full-time',
    },
    workLocation: { type: String, default: '' },

    // Salary
    salary: { type: salarySchema, default: () => ({}) },
    ctcAnnual: { type: Number, default: 0, min: 0 },

    // Bank
    bankDetails: { type: bankDetailsSchema, default: () => ({}) },

    // Present + Permanent address (India HRMS standard)
    presentAddress:   { type: addressSchema, default: () => ({}) },
    permanentAddress: { type: addressSchema, default: () => ({}) },
    sameAsPresent:    { type: Boolean, default: false },

    // Emergency contact
    emergencyContact: { type: emergencyContactSchema, default: () => ({}) },

    // Education history
    education: { type: [educationEntrySchema], default: [] },

    // Compliance (India)
    panNumber: { type: String, default: '', uppercase: true, trim: true },
    aadharNumber: { type: String, default: '', trim: true },
    pfNumber: { type: String, default: '', trim: true },
    esiNumber: { type: String, default: '', trim: true },
    uanNumber: { type: String, default: '', trim: true },

    // Status
    status: {
      type: String,
      enum: ['active', 'on_leave', 'resigned', 'terminated'],
      default: 'active',
      index: true,
    },
    dateOfExit: { type: Date, default: null },

    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, minimize: false }
);

// Apply multi-tenancy
employeeSchema.plugin(tenantPlugin, { field: 'tenantId', required: true });

// Unique per tenant
employeeSchema.index({ tenantId: 1, employeeId: 1 }, { unique: true });
employeeSchema.index({ tenantId: 1, email: 1 }, { sparse: true });
employeeSchema.index({ tenantId: 1, status: 1 });

// Virtual: full name
employeeSchema.virtual('fullName').get(function () {
  return [this.firstName, this.lastName].filter(Boolean).join(' ');
});

// Compute gross salary
employeeSchema.methods.computeGross = function () {
  const s = this.salary || {};
  return (
    (s.basic || 0) +
    (s.hra || 0) +
    (s.conveyance || 0) +
    (s.medicalAllowance || 0) +
    (s.specialAllowance || 0) +
    (s.otherAllowances || 0) +
    (s.bonus || 0) +
    (s.incentive || 0)
  );
};

// Compute deductions
employeeSchema.methods.computeDeductions = function () {
  const s = this.salary || {};
  return (
    (s.pf || 0) +
    (s.esi || 0) +
    (s.professionalTax || 0) +
    (s.incomeTax || 0) +
    (s.loanDeduction || 0) +
    (s.advanceDeduction || 0) +
    (s.otherDeductions || 0)
  );
};

// Compute net
employeeSchema.methods.computeNet = function () {
  return this.computeGross() - this.computeDeductions();
};

export const Employee = mongoose.model('Employee', employeeSchema);
