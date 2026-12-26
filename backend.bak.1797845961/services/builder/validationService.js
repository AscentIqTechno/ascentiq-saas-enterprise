import { parse } from '@babel/parser';
import { logger } from '../../config/logger.js';

export function validateJsx(code, filename = 'unknown.jsx') {
  try {
    parse(code, { sourceType: 'module', plugins: ['jsx'] });
    return { ok: true };
  } catch (err) {
    logger.warn(`JSX validation failed for ${filename}: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

export function validateSpec(spec) {
  const errors = [];
  if (!spec?.name || spec.name.length < 2) errors.push('Site name required');
  if (!spec?.slug || !/^[a-z0-9-]+$/.test(spec.slug)) errors.push('Invalid slug');
  if (!spec?.brand?.name) errors.push('Brand name required');
  if (!spec?.theme?.colors?.primary) errors.push('Primary color required');
  if (!Array.isArray(spec?.sections) || spec.sections.length === 0) {
    errors.push('At least one section required');
  }
  return errors.length === 0 ? { ok: true } : { ok: false, errors };
}
