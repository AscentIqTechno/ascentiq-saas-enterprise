import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomToken, hashToken } from '../../utils/crypto.js';
import { env } from '../../config/env.js';
import { PLATFORM_ROLES, TENANT_ROLES } from '../../config/constants.js';

const PLATFORM_ROLE_VALUES = Object.values(PLATFORM_ROLES);
const TENANT_ROLE_VALUES = Object.values(TENANT_ROLES);

const membershipSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    role: { type: String, enum: TENANT_ROLE_VALUES, default: 'tenant_staff' },
    apps: { type: [{ appSlug: { type: String }, role: { type: String, default: 'app_admin' } }], default: [] },
    joinedAt: { type: Date, default: Date.now },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    // Identity
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    phone: { type: String, default: '', trim: true },

    emailVerified: { type: Boolean, default: false, index: true },
    emailVerificationToken: { type: String, select: false, default: null },
    emailVerificationExpires: { type: Date, select: false, default: null },

    // Password
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: null },
    passwordResetToken: { type: String, select: false, default: null },
    passwordResetExpires: { type: Date, select: false, default: null },

    // Platform role
    platformRole: {
      type: String,
      enum: PLATFORM_ROLE_VALUES,
      default: 'user',
      index: true,
    },

    // Tenant memberships
    memberships: { type: [membershipSchema], default: [] },
    activeTenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null },

    // Subscription cache (source of truth = Subscription)
    plan: { type: String, default: 'free', index: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },

    // Quotas
    sitesQuota: { type: Number, default: 1, min: 0 },
    sitesUsed: { type: Number, default: 0, min: 0 },

    // Security
    loginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false, default: null },

    // Profile
    avatar: { type: String, default: '' },
    locale: { type: String, default: 'en' },
    timezone: { type: String, default: 'Asia/Kolkata' },

    // Status
    isActive: { type: Boolean, default: true, index: true },
    deletedAt: { type: Date, default: null },

    // Meta
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.emailVerificationToken;
        delete ret.emailVerificationExpires;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.twoFactorSecret;
        delete ret.loginAttempts;
        delete ret.lockedUntil;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
userSchema.index({ platformRole: 1, isActive: 1 });
userSchema.index({ 'memberships.tenantId': 1 });

// Virtuals
userSchema.virtual('isDeleted').get(function () {
  return !!this.deletedAt;
});

userSchema.virtual('isLocked').get(function () {
  return !!(this.lockedUntil && this.lockedUntil > new Date());
});

// Hash password on save (only when modified)
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, env.bcryptRounds);
  this.passwordChangedAt = new Date();
  next();
});

// Statics
userSchema.statics.hashPassword = function (plain) {
  return bcrypt.hash(plain, env.bcryptRounds);
};

userSchema.statics.createEmailVerification = function () {
  const raw = randomToken(32);
  return {
    raw,
    hashed: hashToken(raw),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
};

userSchema.statics.createPasswordReset = function () {
  const raw = randomToken(32);
  return {
    raw,
    hashed: hashToken(raw),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  };
};

// Instance methods
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, env.bcryptRounds);
  this.passwordChangedAt = new Date();
};

userSchema.methods.markEmailVerified = function () {
  this.emailVerified = true;
  this.emailVerificationToken = null;
  this.emailVerificationExpires = null;
};

userSchema.methods.registerFailedLogin = async function () {
  this.loginAttempts = (this.loginAttempts || 0) + 1;
  if (this.loginAttempts >= env.maxLoginAttempts) {
    this.lockedUntil = new Date(Date.now() + env.lockDurationMinutes * 60 * 1000);
  }
  await this.save({ validateBeforeSave: false });
};

userSchema.methods.registerSuccessfulLogin = async function (ip) {
  this.loginAttempts = 0;
  this.lockedUntil = null;
  this.lastLoginAt = new Date();
  this.lastLoginIp = ip || null;
  await this.save({ validateBeforeSave: false });
};

userSchema.methods.isMaster = function () {
  return this.platformRole === PLATFORM_ROLES.MASTER;
};

userSchema.methods.isPlatformUser = function () {
  return this.platformRole === PLATFORM_ROLES.USER;
};

userSchema.methods.getTenantRole = function (tenantId) {
  if (!tenantId) return null;
  const id = tenantId.toString();
  const m = this.memberships.find((x) => x.tenantId?.toString() === id);
  return m?.role || null;
};

userSchema.methods.isTenantAdmin = function (tenantId) {
  return this.getTenantRole(tenantId) === TENANT_ROLES.ADMIN;
};

userSchema.methods.isTenantStaff = function (tenantId) {
  return this.getTenantRole(tenantId) === TENANT_ROLES.STAFF;
};

userSchema.methods.canAccessTenant = function (tenantId) {
  if (this.isMaster()) return true;
  return !!this.getTenantRole(tenantId);
};

userSchema.methods.softDelete = async function (byUserId = null) {
  this.deletedAt = new Date();
  this.isActive = false;
  this.updatedBy = byUserId;
  await this.save({ validateBeforeSave: false });
};

userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    emailVerified: this.emailVerified,
    phone: this.phone,
    avatar: this.avatar,
    platformRole: this.platformRole,
    activeTenantId: this.activeTenantId,
    memberships: this.memberships,
    plan: this.plan,
    planId: this.planId,
    sitesQuota: this.sitesQuota,
    sitesUsed: this.sitesUsed,
    twoFactorEnabled: this.twoFactorEnabled,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

// Exclude soft-deleted by default
userSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ deletedAt: null });
  }
  next();
});

export const User = mongoose.model('User', userSchema);
