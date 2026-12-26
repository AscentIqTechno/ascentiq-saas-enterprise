import { fail } from '../utils/apiResponse.js';
export const notFound = (req, res) => fail(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
