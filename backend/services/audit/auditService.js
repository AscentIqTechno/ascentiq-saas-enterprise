import { AuditLog } from '../../models/core/AuditLog.js';
import { logger } from '../../config/logger.js';

export async function log({
  action,
  actorId = null,
  actorEmail = null,
  tenantId = null,
  entity = null,
  entityId = null,
  changes = {},
  meta = {},
  req = null,
  status = 'success',
  message = '',
} = {}) {
  try {
    await AuditLog.create({
      action, actorId, actorEmail, tenantId, entity, entityId,
      changes, meta, status, message,
      ip: req?.ip || '',
      userAgent: req?.headers?.['user-agent'] || '',
    });
  } catch (err) {
    logger.error('Audit log failed:', err.message);
  }
}

export default { log };
