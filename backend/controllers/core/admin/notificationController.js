import { Notification } from '../../../models/core/Notification.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { log as auditLog } from '../../../services/audit/index.js';

export const listNotifications = asyncHandler(async (_req, res) => {
  const items = await Notification.find().sort({ createdAt: -1 }).limit(100).lean();
  return ok(res, { items });
});

export const broadcastNotification = asyncHandler(async (req, res) => {
  const { title, body = '', priority = 'normal', channels = ['in_app'], scope = { type: 'all' }, startAt, endAt } = req.body || {};
  if (!title) return fail(res, 'Title is required', 400);
  const doc = await Notification.create({
    tenantId: scope?.type === "tenants" && scope?.tenantIds?.length === 1 ? scope.tenantIds[0] : null,
    senderRole: "super_admin",
    targetApps: ["all"],
    title, body, priority, channels, scope,
    startAt: startAt ? new Date(startAt) : null,
    endAt: endAt ? new Date(endAt) : null,
    status: 'sent',
    sentAt: new Date(),
    sentBy: req.user._id,
    stats: { recipients: 0, read: 0 },
  });
  await auditLog({
    action: 'notification.broadcast',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { notificationId: doc._id },
    message: `Notification broadcast: ${title}`,
  });
  return ok(res, { notification: doc }, 'Notification sent');
});

export const sendNotification = asyncHandler(async (req, res) => {
  const isSuperAdmin = req.user?.role === "super_admin" || req.user?.role === "master_admin";
  const tenantIdFromReq = req.user?.tenantId || req.tenantId || req.tenant?._id || req.user?.memberships?.[0]?.tenantId;
  const isTenantAdmin =
    isSuperAdmin ||
    req.user?.isTenantAdmin?.(tenantIdFromReq) === true ||
    req.user?.getTenantRole?.(tenantIdFromReq) === "tenant_admin" ||
    req.tenant?.ownerId?.toString?.() === req.user?._id?.toString?.();
  if (!isTenantAdmin) {
    return fail(res, "Not allowed to send workspace notifications", 403);
  }
  const { title, body = '', priority = 'normal', targetApps = ['all'], tenantId } = req.body || {};
  if (!title) return fail(res, 'Title is required', 400);

  const resolvedTenantId = isSuperAdmin ? (tenantId || null) : (req.user?.tenantId || req.tenantId || req.tenant?._id || req.user?.memberships?.[0]?.tenantId);
  if (!resolvedTenantId && !isSuperAdmin) return fail(res, 'Tenant context missing', 400);

  const apps = Array.isArray(targetApps) && targetApps.length ? targetApps : ['all'];

  const doc = await Notification.create({
    title,
    body,
    priority,
    channels: ['in_app'],
    tenantId: resolvedTenantId,
    senderRole: isSuperAdmin ? 'super_admin' : 'tenant_user',
    targetApps: apps,
    audience: isSuperAdmin ? 'all_tenant_users' : 'all_app_users',
    status: 'sent',
    sentAt: new Date(),
    sentBy: req.user._id,
    scope: {
      type: isSuperAdmin ? (tenantId ? 'tenants' : 'all') : 'tenants',
      tenantIds: resolvedTenantId ? [resolvedTenantId] : [],
    },
    stats: { recipients: 0, read: 0 },
  });

  return ok(res, { notification: doc }, 'Notification sent');
});

export const listForUser = asyncHandler(async (req, res) => {
  const tenantId =
    req.user?.tenantId ||
    req.tenantId ||
    req.tenant?._id ||
    req.query?.tenantId ||
    req.user?.memberships?.[0]?.tenantId ||
    null;
  const userId = req.user?._id;
  const roles = [req.user?.role, ...(req.user?.roles || [])].filter(Boolean);
  const appSlug = req.query.app || null;

  const filter = {
    status: "sent",
    readBy: { $ne: userId },
    $and: [
      {
        $or: [
          { targetApps: "all" },
          ...(appSlug ? [{ targetApps: appSlug }] : []),
        ],
      },
      {
        $or: [
          // global
          { "scope.type": "all" },
          // selected tenants
          { "scope.type": "tenants", "scope.tenantIds": tenantId },
          // selected users
          { "scope.type": "users", "scope.userIds": userId },
          // roles
          { "scope.type": "roles", "scope.roles": { $in: roles } },
          // tenant-scoped (tenant admin → app users)
          { tenantId: tenantId },
        ],
      },
    ],
  };

  const items = await Notification.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return ok(res, { items });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user?._id;
  await Notification.updateOne({ _id: id }, { $addToSet: { readBy: userId } });
  return ok(res, { ok: true, id, userId });
});
