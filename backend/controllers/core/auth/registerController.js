import { User } from '../../../models/core/User.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { autoStartTrialForSignup } from '../../../services/subscription/subscriptionService.js';
import { signAccessToken, startSession, issueRefreshToken } from '../../../services/auth/index.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { sendMail, welcomeEmail } from '../../../services/email/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { uniqueSlug } from '../../../utils/slug.js';
import { AUDIT_ACTIONS, PLATFORM_ROLES, TENANT_ROLES } from '../../../config/constants.js';

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, organization } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return fail(res, 'Email already registered', 409);

  const user = await User.create({
    name,
    email,
    passwordHash: password,
    platformRole: PLATFORM_ROLES.USER,
  });

  // Always create a workspace (tenant) for the new user
  const workspaceName = organization || `${name}'s Workspace`;
  const slug = await uniqueSlug(workspaceName, async (s) => !!(await Tenant.findOne({ slug: s })));
  const tenant = await Tenant.create({ name: workspaceName, slug, ownerId: user._id });
  user.memberships.push({ tenantId: tenant._id, role: TENANT_ROLES.ADMIN });
  user.activeTenantId = tenant._id;
  await user.save();

  const { raw: sessionToken, session } = await startSession({ userId: user._id, req });
  const { raw: refreshToken } = await issueRefreshToken({ userId: user._id, sessionId: session._id });
  const accessToken = signAccessToken(user);

  try {
    const tpl = welcomeEmail({ name: user.name, email: user.email });
    await sendMail({ to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  } catch {}
  // ═══ AUTO-START 14-DAY TRIAL ═══
  if (tenant && tenant._id) {
    try {
      await autoStartTrialForSignup({
        userId: user._id,
        tenantId: tenant._id,
      });
      console.log('✅ Auto-trial started for', user.email);
    } catch (trialErr) {
      console.error('⚠️ Auto-trial failed:', trialErr.message);
    }
  }
  // ══════════════════════════════════



  await auditLog({
    action: AUDIT_ACTIONS.USER_SIGNUP,
    actorId: user._id,
    actorEmail: user.email,
    tenantId: tenant?._id,
    req,
    message: 'User signed up',
  });

  return ok(res, {
    user: user.toPublicJSON(),
    tenant: tenant ? { id: tenant._id, name: tenant.name, slug: tenant.slug } : null,
    accessToken,
    refreshToken,
    sessionToken,
  }, 'Signup successful', 201);
});
