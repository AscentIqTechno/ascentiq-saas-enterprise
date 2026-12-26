import { Router } from 'express';
import {
  uploadMyAvatar,
  deleteMyAvatar,
  uploadEmployeeAvatar,
  uploadEmployeeDoc,
  deleteEmployeeDoc,
} from '../../../controllers/apps/ascentiq-hrms/uploadController.js';
import { verifyHrmsAuth, requireHrmsAdmin } from '../../../middleware/hrmsAuth.js';
import { uploadSingle, uploadSingleDoc } from '../../../middleware/upload.js';

const router = Router();

// All upload routes require HRMS auth (sets req.hrmsUser + req.hrmsTenantId)
router.use(verifyHrmsAuth);

// ── My own avatar (any authenticated HRMS user) ────────────
router.post('/avatar',        uploadSingle('file', 3),    uploadMyAvatar);
router.delete('/avatar',                                   deleteMyAvatar);

// ── Employee avatar (admin only — HR uploads for an employee) ──
router.post(
  '/employee/:employeeId/avatar',
  requireHrmsAdmin,
  uploadSingle('file', 3),
  uploadEmployeeAvatar
);

// ── Employee documents (admin only) ────────────────────────
router.post(
  '/employee/:employeeId/document',
  requireHrmsAdmin,
  uploadSingleDoc('file', 10),
  uploadEmployeeDoc
);

router.delete(
  '/employee/:employeeId/document/:docId',
  requireHrmsAdmin,
  deleteEmployeeDoc
);

export default router;
