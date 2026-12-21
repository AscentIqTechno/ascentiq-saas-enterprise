import crypto from 'crypto';
import { User } from '../../../models/core/User.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { Invitation } from '../../../models/core/Invitation.js';
import { HrmsUser as BaseHrmsUser } from '../../../models/apps/ascentiq-hrms/HrmsUser.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { AUDIT_ACTIONS, PLATFORM_ROLES, TENANT_ROLES } from '../../../config/constants.js';
import { signAccessToken } from '../../../services/auth/index.js';
import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { provisionTenantDb } from '../../../services/tenant/tenantProvision.js';
import { getTenantConnection } from '../../../services/tenant/tenantDb.js';
import { sendInviteEmail, sendResetEmail } from "../../../services/mailer.js";

const INVITE_TTL_DAYS = 7;
const FRONTEND_URL = process.env.FRONTEND_URL;

// ─── POST /api/tenants/current/members ──────────────────────
// Creates an Invitation with temp token + appSlugs.
// Returns inviteUrl in response — NO email sent.
export const inviteStaff = asyncHandler(async (req, res) => {
  const { email, name = '', appSlugs = [] } = req.body || {};

  // Tenant invite always grants app-admin (for every app in appSlugs).
  // Employee / manager / accountant roles are assigned later from inside each app.
  const role = 'tenant_admin';   // mapped → hrms_admin at acceptInvite

  if (!email) return fail(res, 'Email required', 400);
  const cleanEmail = email.toLowerCase().trim();

  // Block if already a member of this tenant
  const existingUser = await User.findOne({ email: cleanEmail });
  if (existingUser?.memberships?.some(
    (m) => m.tenantId.toString() === req.tenant._id.toString()
  )) {
    return fail(res, 'User is already a member of this tenant', 409);
  }

  // Revoke any prior pending invites for same tenant+email
  await Invitation.updateMany(
    { tenantId: req.tenant._id, email: cleanEmail, status: 'pending' },
    { $set: { status: 'revoked' } }
  );

  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);

  const inv = await Invitation.create({
    tenantId: req.tenant._id,
    email: cleanEmail,
    name,
    invitedBy: req.user._id,
    role,
    appSlugs: appSlugs.filter(Boolean),
    token,
    expiresAt,
  });

  // Build app-scoped invite URL based on first selected app
  const APP_ROUTES = {
    "ascentiq-hrms": "hrms",
    "ascentiq-jira": "jira",
    "ascentiq-follow": "follow",
    "builder": "builder",
  };
  const firstApp = (appSlugs || []).filter(Boolean)[0];
  const appPath = firstApp ? (APP_ROUTES[firstApp] || firstApp.replace("ascentiq-", "")) : "";
  const inviteUrl = appPath
    ? `${FRONTEND_URL}/apps/${appPath}/invite/${token}`
    : `${FRONTEND_URL}/invite/${token}`;
  await auditLog({
    action: AUDIT_ACTIONS.TENANT_STAFF_INVITED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    req,
    meta: { invitationId: inv._id, email: cleanEmail, role, appSlugs: inv.appSlugs },
    message: `Staff invited: ${cleanEmail}`,
  });

  try {
    await sendInviteEmail({
      to: inv.email,
      inviterName: req.user?.name,
      tenantName: req.tenant?.name,
      role: inv.role,
      inviteUrl,
    });
  } catch (e) {
    console.warn('[inviteController] invite email failed:', e?.message || e);
  }

  return ok(
    res,
    {
      invitation: {
        _id: inv._id,
        email: inv.email,
        name: inv.name,
        role: inv.role,
        appSlugs: inv.appSlugs,
        expiresAt: inv.expiresAt,
      },
inviteUrl,
      token,
    },
    'Invitation created — copy the link and share it',
    201
  );
});

// ─── GET /api/tenants/current/members ───────────────────────
export const listMembers = asyncHandler(async (req, res) => {
  const members = await User.find({ 'memberships.tenantId': req.tenant._id })
    .select('name email platformRole memberships lastLoginAt isActive createdAt')
    .lean();

  const enriched = members.map((m) => {
    const membership = m.memberships.find(
      (x) => x.tenantId.toString() === req.tenant._id.toString()
    );
    return {
      id: m._id,
      name: m.name,
      email: m.email,
      isActive: m.isActive,
      lastLoginAt: m.lastLoginAt,
      joinedAt: membership?.joinedAt,
      role: membership?.role,
      isOwner: req.tenant.ownerId.toString() === m._id.toString(),
    };
  });

  return ok(res, { members: enriched, count: enriched.length });
});

// ─── DELETE /api/tenants/current/members/:userId ────────────
export const removeMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (req.tenant.ownerId.toString() === userId) {
    return fail(res, 'Cannot remove tenant owner', 403);
  }

  const user = await User.findById(userId);
  if (!user) return fail(res, 'User not found', 404);

  user.memberships = user.memberships.filter(
    (m) => m.tenantId.toString() !== req.tenant._id.toString()
  );
  await user.save();

  await auditLog({
    action: AUDIT_ACTIONS.TENANT_UPDATED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    req,
    meta: { removedUserId: userId },
    message: 'Member removed',
  });

  return ok(res, { success: true }, 'Member removed');
});

// ─── GET /api/invitations/:token ────────────────────────────
// Public preview — no auth required.
export const previewInvite = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const inv = await Invitation.findOne({ token, status: 'pending' })
    .populate('tenantId', 'name slug')
    .populate('invitedBy', 'name email');

  if (!inv) return fail(res, 'Invalid or expired invite', 404);
  if (inv.expiresAt < new Date()) {
    inv.status = 'expired';
    await inv.save();
    return fail(res, 'Invitation expired', 410);
  }

  return ok(res, {
    email: inv.email,
    name: inv.name,
    orgName: inv.tenantId?.name || 'Workspace',
    invitedBy: inv.invitedBy?.name || '',
    role: inv.role,
    appSlugs: inv.appSlugs || [],
    expiresAt: inv.expiresAt,
  });
});

// ─── POST /api/invitations/:token/accept ────────────────────
// Public accept — creates/finds User, pushes membership, provisions
// app-specific user records (e.g. HrmsUser) for apps in appSlugs.
export const acceptInvite = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { name = '', password } = req.body || {};

  const inv = await Invitation.findOne({ token, status: 'pending' });
  if (!inv) return fail(res, 'Invalid invite', 404);
  if (inv.expiresAt < new Date()) return fail(res, 'Invitation expired', 410);

  // 1) Main User — create or update
  let user = await User.findOne({ email: inv.email });
  if (!user) {
    if (!password || password.length < 6) {
      return fail(res, 'Password (min 6 chars) required to create account', 400);
    }
    user = await User.create({
      name: name || inv.name || inv.email.split('@')[0],
      email: inv.email,
      passwordHash: password, // User model pre('save') hashes
      platformRole: PLATFORM_ROLES.USER,
      emailVerified: true,
      createdBy: inv.invitedBy,
    });
  } else if (password) {
    user.passwordHash = password;
    await user.save();
  }

  // 2) Membership
  const already = user.memberships?.some(
    (m) => m.tenantId.toString() === inv.tenantId.toString()
  );
  if (!already) {
    user.memberships.push({
      tenantId: inv.tenantId,
      role: inv.role || TENANT_ROLES.STAFF,
      invitedBy: inv.invitedBy,
    });
  }
  user.activeTenantId = inv.tenantId;
  await user.save();

  // 3) Provision app-specific users for apps in appSlugs
  try {
    const apps = inv.appSlugs || [];
    if (apps.length > 0) {
      const tenant = await Tenant.findById(inv.tenantId);
      if (tenant) {
        await provisionTenantDb(tenant._id);
        const conn = await getTenantConnection(tenant._id);

        // HRMS user
        if (apps.includes('ascentiq-hrms')) {
          const HRMS_ROLES = ['hrms_admin', 'hrms_manager', 'hrms_employee', 'hrms_accountant'];
          const GENERIC_MAP = { tenant_admin: 'hrms_admin', tenant_manager: 'hrms_manager', tenant_staff: 'hrms_employee' };
          const hrmsRole = HRMS_ROLES.includes(inv.role)
            ? inv.role
            : (GENERIC_MAP[inv.role] || 'hrms_admin');
          try {
            const HrmsUser = await resolveModel(tenant._id, 'HrmsUser', BaseHrmsUser);
            const existsH = await HrmsUser.findOne({ email: inv.email });
            if (!existsH) {
              const passwordHash = await HrmsUser.hashPassword(
                password || crypto.randomBytes(12).toString('hex')
              );
              await HrmsUser.create({
                name: name || inv.name || user.name,
                email: inv.email,
                passwordHash,
                tenantId: tenant._id,
                role: hrmsRole,
                isOwner: false,
                emailVerified: true,
              });
            }
          } catch (e) {
            console.error('[acceptInvite] HRMS user provision failed:', e.message);
          }
        }

        // Add blocks here for jira / follow if they have their own user tables:
        // if (apps.includes('ascentiq-jira')) { ... }
        // if (apps.includes('ascentiq-follow')) { ... }
      }
    }
  } catch (e) {
    console.error('[acceptInvite] provisioning failed:', e.message);
  }

  // 4) Mark invitation accepted
  inv.status = 'accepted';
  inv.acceptedAt = new Date();
  inv.acceptedBy = user._id;
  await inv.save();

  // 5) Return login token
  const accessToken = signAccessToken(user);

  return ok(res, {
    accessToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      activeTenantId: inv.tenantId,
    },
  }, 'Invitation accepted — welcome to the workspace');
});


export const resetMemberPassword = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const tenant = req.tenant;

  const user = await User.findById(userId);
  if (!user) return fail(res, 'User not found', 404);

  const mem = user.memberships?.find(
    (m) => m.tenantId.toString() === tenant._id.toString()
  );
  if (!mem) return fail(res, 'User is not a member of this tenant', 404);
  if (tenant.ownerId.toString() === userId) {
    return fail(res, 'Cannot reset the tenant owner\'s password this way', 403);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  let hrmsResetDone = false;
  try {
    const conn = await getTenantConnection(tenant._id);
    const HrmsUser = conn.models.HrmsUser || conn.model('HrmsUser', BaseHrmsUser.schema);
    const hUser = await HrmsUser.findOne({ email: user.email });
    if (hUser) {
      await HrmsUser.updateOne(
        { _id: hUser._id },
        { $set: { passwordResetToken: hashed, passwordResetExpires: expiresAt } }
      );
      hrmsResetDone = true;
    }
  } catch (e) {
    console.error('[resetMemberPassword] HRMS update failed:', e.message);
  }

  if (!hrmsResetDone) {
    return fail(res, 'Member has no HRMS account — cannot generate reset link', 404);
  }

  const resetUrl = `${process.env.FRONTEND_URL}/apps/hrms/reset-password/${rawToken}`;

  try {
    await sendResetEmail({ to: user.email, name: user.name, resetUrl });
  } catch (e) {
    console.warn("[inviteController] reset email failed:", e?.message || e);
  }

  return ok(res, {
    resetUrl,
    target: 'hrms',
    expiresAt,
    email: user.email,
  }, 'Reset link generated — copy and share with the member');
});

export const toggleMemberActive = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { isActive } = req.body || {};
  const tenant = req.tenant;

  if (typeof isActive !== 'boolean') return fail(res, 'isActive (boolean) required', 400);
  if (tenant.ownerId.toString() === userId) {
    return fail(res, 'Cannot deactivate the tenant owner', 403);
  }

  const user = await User.findById(userId);
  if (!user) return fail(res, 'User not found', 404);

  const mem = user.memberships?.find(
    (m) => m.tenantId.toString() === tenant._id.toString()
  );
  if (!mem) return fail(res, 'User is not a member of this tenant', 404);

  user.isActive = isActive;
  await user.save();

  try {
    const conn = await getTenantConnection(tenant._id);
    const HrmsUser = conn.models.HrmsUser || conn.model('HrmsUser', BaseHrmsUser.schema);
    const hUser = await HrmsUser.findOne({ email: user.email });
    if (hUser) {
      await HrmsUser.updateOne({ _id: hUser._id }, { $set: { isActive } });
    }
  } catch (e) {
    console.error('[toggleMemberActive] HRMS update failed:', e.message);
  }

  return ok(res, { userId, isActive }, isActive ? 'Member activated' : 'Member deactivated');
});

export const listPendingInvitations = asyncHandler(async (req, res) => {
  const tenant = req.tenant;
  const now = new Date();

  const invitations = await Invitation.find({
    tenantId: tenant._id,
    status: 'pending',
    expiresAt: { $gt: now },
  }).sort({ createdAt: -1 }).lean();

  const APP_ROUTES = {
    'ascentiq-hrms': 'hrms',
    'ascentiq-jira': 'jira',
    'ascentiq-follow': 'follow',
    'builder': 'builder',
  };
  const FRONTEND_URL = process.env.FRONTEND_URL;

  const enriched = invitations.map(inv => {
    const firstApp = (inv.appSlugs || [])[0];
    const appPath = firstApp ? (APP_ROUTES[firstApp] || firstApp.replace('ascentiq-', '')) : '';
    const inviteUrl = appPath
      ? `${FRONTEND_URL}/apps/${appPath}/invite/${inv.token}`
      : `${FRONTEND_URL}/invite/${inv.token}`;
    return {
      _id: inv._id,
      email: inv.email,
      name: inv.name,
      role: inv.role,
      appSlugs: inv.appSlugs || [],
      expiresAt: inv.expiresAt,
      createdAt: inv.createdAt,
      inviteUrl,
      token: inv.token,
    };
  });

  return ok(res, { invitations: enriched, count: enriched.length });
});

export const revokeInvitation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const tenant = req.tenant;

  const inv = await Invitation.findOne({ _id: id, tenantId: tenant._id });
  if (!inv) return fail(res, 'Invitation not found', 404);
  if (inv.status !== 'pending') return fail(res, 'Invitation is not pending', 400);

  inv.status = 'revoked';
  await inv.save();

  return ok(res, { revoked: true }, 'Invitation revoked');
});
