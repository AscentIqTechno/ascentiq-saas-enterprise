import { Router } from 'express';
import {
  hrmsRegister, hrmsLogin, hrmsLogout, hrmsMe, hrmsUpdateMe, hrmsChangePassword, updateUserRole, hrmsForgotPassword, hrmsResetPassword,
} from '../../../controllers/apps/ascentiq-hrms/hrmsAuthController.js';
import { verifyHrmsAuth, requireHrmsAdmin } from '../../../middleware/hrmsAuth.js';

const router = Router();

router.post('/register',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Register new HRMS organization + owner' */
  hrmsRegister
);

router.post('/login',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'HRMS login' */
  hrmsLogin
);

router.post('/logout',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'HRMS logout' */
  hrmsLogout
);

router.post('/forgot-password',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Request HRMS password reset email' */
  hrmsForgotPassword
);

router.post('/reset-password/:token',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Reset HRMS password with token' */
  hrmsResetPassword
);

router.get('/me',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Get current HRMS user' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyHrmsAuth, hrmsMe
);

router.patch('/me',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Update HRMS profile' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyHrmsAuth, hrmsUpdateMe
);

router.patch('/password',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Change HRMS password' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyHrmsAuth, hrmsChangePassword
);

router.patch('/users/:id/role',
  /* #swagger.tags = ['HRMS - Auth'] */
  /* #swagger.summary = 'Change HRMS user role (admin only)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyHrmsAuth, requireHrmsAdmin, updateUserRole
);

export default router;
