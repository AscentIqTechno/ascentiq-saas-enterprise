import { Router } from 'express';
import {
  listAllTenants, getTenant, updateTenant, toggleTenantActive, deleteTenant,
  listAllUsers, getUser, updateUser, toggleUserActive, deleteUser,
  getPlatformStats,
  createTenant, createUser,
} from '../../controllers/core/adminController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { requireMaster } from '../../middleware/requireMaster.js';

const router = Router();

router.use(verifyAuth, requireMaster);

// Stats
router.get('/stats', getPlatformStats);

// Tenants
router.get('/tenants', listAllTenants);
router.get('/tenants/:id', getTenant);
router.patch('/tenants/:id', updateTenant);
router.post('/tenants/:id/toggle', toggleTenantActive);
router.delete('/tenants/:id', deleteTenant);

// Users
router.get('/users', listAllUsers);
router.get('/users/:id', getUser);
router.patch('/users/:id', updateUser);
router.post('/users/:id/toggle', toggleUserActive);
router.delete('/users/:id', deleteUser);

export default router;

// ═══ ADMIN CREATE ═══
router.post('/tenants', createTenant);
router.post('/users', createUser);
