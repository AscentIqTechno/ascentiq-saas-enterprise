import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomToken, hashToken } from '../../../utils/crypto.js';
import { env } from '../../../config/env.js';

const hrmsUserSchema = new mongoose.Schema(
  {
    // Identity
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    phone: { type: String, default: '', trim: true },

    // Password
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: null },
    passwordResetToken: { type: String, select: false, default: null },
    passwordResetExpires: { type: Date, select: false, default: null },

    // Email verification
    emailVerified: { type: Boolean, default: false, index: true },
    emailVerificationToken: { type: String, select: false, default: null },
    emailVerificationExpires: { type: Date, select: false, default: null },

    // HRMS Role (scoped to one org/tenant)
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    role: {
      type: String,
      enum: ['hrms_admin', 'hrms_manager', 'hrms_accountant', 'hrms_employee'],
      default: 'hrms_admin',
      index: true,
    },

    // Optional link to Employee record
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },

    // If this user is the organization owner (creator)
    isOwner: { type: Boolean, default: false, index: true },

    // Profile
    avatar: { type: String, default: '' },
    designation: { type: String, default: '' },
    locale: { type: String, enum: ['en', 'hi', 'zh', 'ja'], default: 'en' },

    // Security
    loginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: null },

    // Status
    isActive: { type: Boolean, default: true, index: true },
    deletedAt: { type: Date, default: null, index: true },

    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'HrmsUser', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'HrmsUser', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.emailVerificationToken;
        delete ret.passwordResetToken;
        delete ret.loginAttempts;
        delete ret.lockedUntil;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
hrmsUserSchema.index({ tenantId: 1, email: 1 }, { unique: true });
hrmsUserSchema.index({ tenantId: 1, role: 1 });

// Virtuals
hrmsUserSchema.virtual('isLocked').get(function () {
  return !!(this.lockedUntil && this.lockedUntil > new Date());
});

// NOTE: Password is hashed in the controller via HrmsUser.hashPassword().
// Do NOT add a pre-save hook here — it would double-hash.

// Statics
hrmsUserSchema.statics.hashPassword = function (plain) {
  return bcrypt.hash(plain, env.bcryptRounds);
};

hrmsUserSchema.statics.createEmailVerification = function () {
  const raw = randomToken(32);
  return {
    raw,
    hashed: hashToken(raw),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
};

hrmsUserSchema.statics.createPasswordReset = function () {
  const raw = randomToken(32);
  return {
    raw,
    hashed: hashToken(raw),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  };
};

// Methods
hrmsUserSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

hrmsUserSchema.methods.registerFailedLogin = async function () {
  this.loginAttempts = (this.loginAttempts || 0) + 1;
  if (this.loginAttempts >= env.maxLoginAttempts) {
    this.lockedUntil = new Date(Date.now() + env.lockDurationMinutes * 60 * 1000);
  }
  await this.save({ validateBeforeSave: false });
};

hrmsUserSchema.methods.registerSuccessfulLogin = async function (ip) {
  this.loginAttempts = 0;
  this.lockedUntil = null;
  this.lastLoginAt = new Date();
  this.lastLoginIp = ip || null;
  await this.save({ validateBeforeSave: false });
};

hrmsUserSchema.methods.isHrmsAdmin = function () {
  return this.role === 'hrms_admin';
};

hrmsUserSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    role: this.role,
    isOwner: this.isOwner,
    tenantId: this.tenantId,
    avatar: this.avatar,
    designation: this.designation,
    emailVerified: this.emailVerified,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

// Exclude soft-deleted
hrmsUserSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ deletedAt: null });
  }
  next();
});

export const HrmsUser = mongoose.model('HrmsUser', hrmsUserSchema);
