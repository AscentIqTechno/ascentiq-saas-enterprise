import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema(
  {
    tenantId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    email:     { type: String, required: true, lowercase: true, trim: true },
    name:      { type: String, default: '' },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role:      { type: String, default: 'tenant_staff' },
    appSlugs:  [{ type: String }],
    token:     { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true },
    status:    { type: String, enum: ['pending', 'accepted', 'revoked', 'expired'], default: 'pending' },
    acceptedAt: { type: Date, default: null },
    acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

invitationSchema.index({ tenantId: 1, email: 1, status: 1 });

export const Invitation = mongoose.model('Invitation', invitationSchema);
