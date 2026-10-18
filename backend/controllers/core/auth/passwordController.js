import { requestPasswordReset, resetPasswordWithToken, changePassword as changePasswordSvc } from '../../../services/auth/index.js';
import { ok } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await requestPasswordReset({ email: req.body.email, req });
  return ok(res, result, 'If this email exists, a reset link has been sent');
});

export const resetPassword = asyncHandler(async (req, res) => {
  await resetPasswordWithToken({ token: req.body.token, newPassword: req.body.newPassword, req });
  return ok(res, { success: true }, 'Password reset successful');
});

export const changePassword = asyncHandler(async (req, res) => {
  await changePasswordSvc({
    userId: req.user._id,
    oldPassword: req.body.oldPassword,
    newPassword: req.body.newPassword,
    req,
  });
  return ok(res, { success: true }, 'Password changed');
});
