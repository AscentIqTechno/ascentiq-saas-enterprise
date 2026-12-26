import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { cloudinaryService } from '../../../services/upload/cloudinaryService.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

const AVATAR_TRANSFORM = [
  { width: 400, height: 400, crop: 'fill', gravity: 'face' },
];

// ════════════════════════════════════════════════════════════════════
//  My avatar (HrmsUser)
// ════════════════════════════════════════════════════════════════════
export const uploadMyAvatar = asyncHandler(async (req, res) => {
  if (!req.file) return fail(res, 'No file uploaded', 400);

  const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
      tenantId,
      folder: 'hrms/avatars',
    publicId: `hrms_user_${req.hrmsUser._id}_${Date.now()}`,
    transformation: AVATAR_TRANSFORM,
  });

  if (req.hrmsUser.avatar) {
    const oldId = cloudinaryService.extractPublicId(req.hrmsUser.avatar);
    if (oldId) await cloudinaryService.deleteAsset(oldId, { tenantId }).catch(() => {});
  }

  req.hrmsUser.avatar = result.secure_url;
  await req.hrmsUser.save();

  return ok(res, { avatar: result.secure_url, user: req.hrmsUser.toPublicJSON() }, 'Avatar updated');
});

export const deleteMyAvatar = asyncHandler(async (req, res) => {
  if (req.hrmsUser.avatar) {
    const oldId = cloudinaryService.extractPublicId(req.hrmsUser.avatar);
    if (oldId) await cloudinaryService.deleteAsset(oldId, { tenantId }).catch(() => {});
  }
  req.hrmsUser.avatar = '';
  await req.hrmsUser.save();
  return ok(res, { user: req.hrmsUser.toPublicJSON() }, 'Avatar removed');
});

// ════════════════════════════════════════════════════════════════════
//  Employee avatar (HR uploads on behalf)
// ════════════════════════════════════════════════════════════════════
export const uploadEmployeeAvatar = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);
  if (!req.file) return fail(res, 'No file uploaded', 400);

  const employee = await Employee.findOne({ _id: req.params.employeeId, tenantId, isActive: true });
  if (!employee) return fail(res, 'Employee not found', 404);

  const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
      tenantId,
      folder: 'hrms/employee-avatars',
    publicId: `emp_${employee._id}_${Date.now()}`,
    transformation: AVATAR_TRANSFORM,
  });

  if (employee.profileImage) {
    const oldId = cloudinaryService.extractPublicId(employee.profileImage);
    if (oldId) await cloudinaryService.deleteAsset(oldId, { tenantId }).catch(() => {});
  }

  employee.profileImage = result.secure_url;
  await employee.save();

  return ok(res, { profileImage: result.secure_url }, 'Employee photo updated');
});

// ════════════════════════════════════════════════════════════════════
//  Employee documents (Aadhar, 10th, 12th, PAN, etc.)
// ════════════════════════════════════════════════════════════════════
export const uploadEmployeeDoc = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);
  if (!req.file) return fail(res, 'No file uploaded', 400);

  const { docType } = req.body;
  if (!docType || !String(docType).trim()) {
    return fail(res, 'docType is required (e.g. aadhar, pan, 10th, 12th)', 400);
  }

  const employee = await Employee.findOne({ _id: req.params.employeeId, tenantId, isActive: true });
  if (!employee) return fail(res, 'Employee not found', 404);

  const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
      tenantId,
      folder: `hrms/documents/${employee._id}`,
    publicId: `${docType}_${Date.now()}`,
  });

  employee.documents = employee.documents || [];
  employee.documents.push({
    type: String(docType).trim(),
    url: result.secure_url,
    publicId: result.public_id || '',
    fileName: req.file.originalname || '',
    mimeType: req.file.mimetype || '',
    size: req.file.size || 0,
    uploadedAt: new Date(),
    uploadedBy: req.hrmsUser._id,
  });
  await employee.save();

  return ok(res, { documents: employee.documents }, 'Document uploaded');
});

export const deleteEmployeeDoc = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const employee = await Employee.findOne({ _id: req.params.employeeId, tenantId, isActive: true });
  if (!employee) return fail(res, 'Employee not found', 404);

  const docId = req.params.docId;
  const doc = (employee.documents || []).find((d) => String(d._id) === docId);
  if (!doc) return fail(res, 'Document not found', 404);

  if (doc.publicId) {
    await cloudinaryService.deleteAsset(doc.publicId, { tenantId }).catch(() => {});
  }

  employee.documents = employee.documents.filter((d) => String(d._id) !== docId);
  await employee.save();

  return ok(res, { documents: employee.documents }, 'Document removed');
});
