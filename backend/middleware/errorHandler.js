import { logger } from '../utils/logger.js';
import { fail } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, _next) => {
  logger.error(`[${req.method} ${req.originalUrl}]`, err.message);
  if (err.stack && process.env.NODE_ENV !== 'production') logger.debug(err.stack);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    return fail(res, 'Validation failed', 422, errors);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return fail(res, `${field} already exists`, 409);
  }

  if (err.name === 'CastError') return fail(res, `Invalid ${err.path}`, 400);
  if (err.name === 'JsonWebTokenError') return fail(res, 'Invalid token', 401);
  if (err.name === 'TokenExpiredError') return fail(res, 'Token expired', 401);

  const status = err.statusCode || err.status || 500;
  return fail(res, err.message || 'Internal server error', status);
};
