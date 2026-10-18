import { fail } from './apiResponse.js';

export const runValidator = (schema, data) => {
  const r = schema.safeParse(data);
  if (r.success) return { ok: true, data: r.data };
  return {
    ok: false,
    errors: r.error.issues.map((i) => ({
      path: i.path.join('.'),
      message: i.message,
      code: i.code,
    })),
  };
};

export const validateBody = (schema) => (req, res, next) => {
  const { ok, data, errors } = runValidator(schema, req.body);
  if (!ok) return fail(res, 'Validation failed', 422, errors);
  req.body = data;
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const { ok, data, errors } = runValidator(schema, req.query);
  if (!ok) return fail(res, 'Invalid query', 422, errors);
  req.query = data;
  next();
};

export const validateParams = (schema) => (req, res, next) => {
  const { ok, data, errors } = runValidator(schema, req.params);
  if (!ok) return fail(res, 'Invalid params', 422, errors);
  req.params = data;
  next();
};
