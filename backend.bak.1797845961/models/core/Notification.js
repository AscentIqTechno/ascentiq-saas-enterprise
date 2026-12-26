import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, default: '' },
    priority: { type: String, enum: ['normal', 'important', 'urgent'], default: 'normal' },
    channels: { type: [String], default: ["in_app"] },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant", default: null, index: true },
    senderRole: { type: String, enum: ["super_admin", "tenant_user"], default: "super_admin" },
    targetApps: { type: [String], default: ["all"] },          // ["all"] or ["hrms","jira",...]
    audience: { type: String, enum: ["all_tenant_users", "all_app_users"], default: "all_app_users" },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    scope: {
      type: { type: String, enum: ['all', 'tenants', 'users', 'roles'], default: 'all' },
      tenantIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }],
      userIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      roles: { type: [String], default: [] },
    },
    startAt: { type: Date, default: null },
    endAt: { type: Date, default: null },
    status: { type: String, enum: ['draft', 'sent', 'expired'], default: 'draft' },
    sentAt: { type: Date, default: null },
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    stats: { recipients: { type: Number, default: 0 }, read: { type: Number, default: 0 } },
  },
  { timestamps: true }
);

export const Notification = mongoose.model('Notification', notificationSchema);
