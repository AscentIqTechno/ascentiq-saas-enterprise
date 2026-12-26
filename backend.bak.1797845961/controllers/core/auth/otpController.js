import { User } from '../../../models/core/User.js';
import { sendOtp, verifyOtp } from '../../../services/auth/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { OTP_PURPOSES } from '../../../config/constants.js';

export const sendEmailVerifyOtp = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  if (!user) return fail(res, 'No account with this email', 404);
  const result = await sendOtp({
    email: user.email,
    purpose: OTP_PURPOSES.EMAIL_VERIFY,
    userId: user._id,
    name: user.name,
    req,
  });
  return ok(res, result, 'Verification code sent');
});

export const verifyEmailOtp = asyncHandler(async (req, res) => {
  const { email, code } = req.body;
  await verifyOtp({ email, purpose: OTP_PURPOSES.EMAIL_VERIFY, code });
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    user.markEmailVerified();
    await user.save({ validateBeforeSave: false });
  }
  return ok(res, { verified: true }, 'Email verified');
});
