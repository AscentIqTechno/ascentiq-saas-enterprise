import { Router } from 'express';
import {
  signup, login, me, refresh, logout,
  updateProfile, changePassword, deleteAccount,
  sendEmailVerifyOtp, verifyEmailOtp,
  forgotPassword, resetPassword,
  listSessions, revokeSession, revokeAllSessions,
} from '../../controllers/core/auth/index.js';
import { verifyAuth } from '../../middleware/auth.js';
import { loginLimiter, authLimiter, otpLimiter, passwordLimiter } from '../../middleware/rateLimit.js';
import { requireSignupOpen } from '../../middleware/requireSubscriptionMode.js';
import { validateBody } from '../../middleware/validate.js';
import { signupSchema, loginSchema, refreshSchema, updateProfileSchema, changePasswordSchema } from '../../validators/core/auth.validator.js';
import { sendOtpSchema, verifyOtpSchema } from '../../validators/core/otp.validator.js';
import { forgotPasswordSchema, resetPasswordSchema } from '../../validators/core/password.validator.js';

const router = Router();

router.post('/signup',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Register new user' */
  loginLimiter, requireSignupOpen, validateBody(signupSchema), signup
);

router.post('/login',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Login with email and password' */
  loginLimiter, validateBody(loginSchema), login
);

router.post('/refresh',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Rotate refresh token' */
  validateBody(refreshSchema), refresh
);

router.post('/otp/send',
  /* #swagger.tags = ['OTP'] */
  /* #swagger.summary = 'Send OTP' */
  otpLimiter, validateBody(sendOtpSchema), sendEmailVerifyOtp
);

router.post('/otp/verify',
  /* #swagger.tags = ['OTP'] */
  /* #swagger.summary = 'Verify OTP' */
  otpLimiter, validateBody(verifyOtpSchema), verifyEmailOtp
);

router.post('/password/forgot',
  /* #swagger.tags = ['Password'] */
  /* #swagger.summary = 'Request password reset' */
  passwordLimiter, validateBody(forgotPasswordSchema), forgotPassword
);

router.post('/password/reset',
  /* #swagger.tags = ['Password'] */
  /* #swagger.summary = 'Reset password with token' */
  passwordLimiter, validateBody(resetPasswordSchema), resetPassword
);

router.get('/me',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Get current user' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyAuth, me
);

router.patch('/me',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Update profile' */
  verifyAuth, validateBody(updateProfileSchema), updateProfile
);

router.post('/logout',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Logout current session' */
  verifyAuth, logout
);

router.post('/password/change',
  /* #swagger.tags = ['Password'] */
  /* #swagger.summary = 'Change password (logged in)' */
  verifyAuth, validateBody(changePasswordSchema), changePassword
);

router.patch('/me/password',
  /* #swagger.tags = ['Password'] */
  /* #swagger.summary = 'Change password (logged in)' */
  verifyAuth, validateBody(changePasswordSchema), changePassword
);

router.delete('/me',
  /* #swagger.tags = ['Auth'] */
  /* #swagger.summary = 'Delete own account' */
  verifyAuth, deleteAccount
);



router.get('/sessions',
  /* #swagger.tags = ['Sessions'] */
  /* #swagger.summary = 'List active sessions' */
  verifyAuth, listSessions
);

router.delete('/sessions/:sessionId',
  /* #swagger.tags = ['Sessions'] */
  /* #swagger.summary = 'Revoke a session' */
  verifyAuth, revokeSession
);

router.delete('/sessions',
  /* #swagger.tags = ['Sessions'] */
  /* #swagger.summary = 'Revoke all sessions' */
  verifyAuth, revokeAllSessions
);

export default router;
