import { getTenantConnection } from './tenantDb.js';
import { logger } from '../../config/logger.js';

const TENANT_COLLECTIONS = [
  'hrmsusers', 'employees', 'departments', 'attendances',
  'leaverequests', 'regularisationrequests', 'payrolls', 'salaryslips', 'hrmssettings',
  'jirausers', 'projects', 'issues', 'sprints',
  'followusers', 'leads', 'followups', 'reminders',
  'builderusers', 'buildersites', 'pages', 'sitetemplates', 'buildersiteversions',
  'sites', 'sitecontents', 'sitecontentrevisions',
  'file_metadata', 'tenant_settings',
];

export async function provisionTenantDb(tenantId) {
  const conn = await getTenantConnection(tenantId);
  const existing = new Set((await conn.db.listCollections().toArray()).map(c => c.name));
  for (const name of TENANT_COLLECTIONS) {
    if (!existing.has(name)) await conn.db.createCollection(name);
  }
  logger.info(`Tenant DB provisioned for ${tenantId} (${TENANT_COLLECTIONS.length} collections)`);
  return conn;
}
