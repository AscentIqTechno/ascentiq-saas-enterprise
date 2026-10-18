import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { HrmsUser } from '../../models/apps/ascentiq-hrms/HrmsUser.js';

const HRMS_ACCESS_TTL = '7d';   // longer than platform (7 days)

/**
 * Sign HRMS access token.
 */
export function signHrmsToken(hrmsUser) {
  return jwt.sign(
    {
      sub: String(hrmsUser._id),
      type: 'hrms_access',
      role: hrmsUser.role,
      tenantId: String(hrmsUser.tenantId),
      isOwner: hrmsUser.isOwner,
    },
    env.jwtSecret,
    { expiresIn: HRMS_ACCESS_TTL }
  );
}

/**
 * Verify HRMS access token. Returns payload or null.
 */
export function verifyHrmsToken(token) {
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.type !== 'hrms_access') return null;
    return payload;
  } catch (err) {
    return null;
  }
}

/**
 * Extract HRMS token from request:
 *  1. Authorization: Bearer <token>
 *  2. Cookie: hrms_token
 */
export function extractHrmsToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  if (req.cookies?.hrms_token) return req.cookies.hrms_token;
  return null;
}
