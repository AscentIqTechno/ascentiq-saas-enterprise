import { verifyAccessToken } from '../services/auth/tokenService.js';
import { User } from '../models/core/User.js';
import { fail } from '../utils/apiResponse.js';

function extractToken(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7).trim();
  if (req.cookies?.accessToken) return req.cookies.accessToken;
  return null;
}

export async function verifyAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) return fail(res, 'Authentication required', 401);

    const payload = verifyAccessToken(token);

    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) {
      return fail(res, 'User not found or inactive', 401);
    }

    req.user = user;
    req.auth = payload;
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Session expired. Please log in again.'
      : 'Invalid token';
    return fail(res, msg, 401);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.isActive) {
        req.user = user;
        req.auth = payload;
      }
    }
  } catch {
  }
  next();
}

export { extractToken };
