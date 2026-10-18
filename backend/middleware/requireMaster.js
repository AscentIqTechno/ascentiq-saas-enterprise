import { fail } from '../utils/apiResponse.js';

export function requireMaster(req, res, next) {
  if (!req.user) return fail(res, 'Authentication required', 401);
  if (!req.user.isMaster()) {
    return fail(res, 'Master access required', 403);
  }
  next();
}
