import rateLimit from 'express-rate-limit';
import { fail } from '../utils/apiResponse.js';

const handler = (_req, res) =>
  fail(res, 'Too many requests. Please try again later.', 429);

const commonOpts = {
  standardHeaders: true,
  legacyHeaders: false,
  handler,
};

export const globalLimiter = rateLimit({
  ...commonOpts,
  windowMs: 15 * 60 * 1000,
  max: 300,
});

export const authLimiter = rateLimit({
  ...commonOpts,
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
});

export const loginLimiter = rateLimit({
  ...commonOpts,
  windowMs: 15 * 60 * 1000,
  max: 10,
});

export const otpLimiter = rateLimit({
  ...commonOpts,
  windowMs: 10 * 60 * 1000,
  max: 5,
});

export const passwordLimiter = rateLimit({
  ...commonOpts,
  windowMs: 60 * 60 * 1000,
  max: 5,
});

export const settingsWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many settings updates, please slow down.' },
});
