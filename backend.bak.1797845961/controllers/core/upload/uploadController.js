import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { cloudinaryService } from '../../../services/upload/cloudinaryService.js';
import { User } from '../../../models/core/User.js';
import { Tenant } from '../../../models/core/Tenant.js';

const AVATAR_TRANSFORM = [
  { width: 400, height: 400, crop: 'fill', gravity: 'face' },
];

const LOGO_TRANSFORM = [
  { width: 400, height: 400, crop: 'fit' },
];

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) return fail(res, 'No file uploaded', 400);

  const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
    folder: 'avatars',
    publicId: `user_${req.user._id}_${Date.now()}`,
    transformation: AVATAR_TRANSFORM,
  });

  // Delete old avatar
  if (req.user.avatar) {
    const oldId = cloudinaryService.extractPublicId(req.user.avatar);
    if (oldId) await cloudinaryService.deleteAsset(oldId);
  }

  req.user.avatar = result.secure_url;
  await req.user.save();

  return ok(res, { avatar: result.secure_url, user: req.user.toPublicJSON() }, 'Avatar updated');
});

export const deleteAvatar = asyncHandler(async (req, res) => {
  if (req.user.avatar) {
    const oldId = cloudinaryService.extractPublicId(req.user.avatar);
    if (oldId) await cloudinaryService.deleteAsset(oldId);
  }
  req.user.avatar = '';
  await req.user.save();
  return ok(res, { user: req.user.toPublicJSON() }, 'Avatar removed');
});

export const uploadTenantLogo = asyncHandler(async (req, res) => {
  if (!req.file) return fail(res, 'No file uploaded', 400);

  const tenantId = req.tenant?._id || req.user.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const tenant = await Tenant.findById(tenantId);
  if (!tenant) return fail(res, 'Tenant not found', 404);

  const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
    folder: 'tenant-logos',
    publicId: `tenant_${tenant._id}_${Date.now()}`,
    transformation: LOGO_TRANSFORM,
  });

  // Delete old logo
  if (tenant.branding?.logoUrl) {
    const oldId = cloudinaryService.extractPublicId(tenant.branding.logoUrl);
    if (oldId) await cloudinaryService.deleteAsset(oldId);
  }

  tenant.branding = tenant.branding || {};
  tenant.branding.logoUrl = result.secure_url;
  await tenant.save();

  return ok(res, { logoUrl: result.secure_url, tenant }, 'Logo updated');
});
