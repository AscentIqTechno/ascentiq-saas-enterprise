import { User } from '../../../models/core/User.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { sendMail, welcomeEmail } from '../../../services/email/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { AUDIT_ACTIONS, PLATFORM_ROLES } from '../../../config/constants.js';

export const inviteStaff = asyncHandler(async (req, res) => {
  const { email, name, role } = req.body;

  let user = await User.findOne({ email: email.toLowerCase() });
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await User.create({
      name: name || email.split('@')[0],
      email: email.toLowerCase(),
      passwordHash: Math.random().toString(36).slice(2, 15) + 'Aa1!',
      platformRole: PLATFORM_ROLES.USER,
      emailVerified: false,
      createdBy: req.user._id,
    });
  }

  const existing = user.memberships.find(
    (m) => m.tenantId.toString() === req.tenant._id.toString()
  );

  if (existing) return fail(res, 'User is already a member of this tenant', 409);

  user.memberships.push({
    tenantId: req.tenant._id,
    role,
    invitedBy: req.user._id,
  });
  await user.save();

  try {
    const tpl = welcomeEmail({ name: user.name, email: user.email });
    await sendMail({ to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  } catch {}

  await auditLog({
    action: AUDIT_ACTIONS.TENANT_STAFF_INVITED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    req,
    meta: { invitedUserId: user._id, role, isNewUser },
    message: `Staff invited: ${email}`,
  });

  return ok(
    res,
    { user: user.toPublicJSON(), isNewUser },
    'Staff member added',
    201
  );
});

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
