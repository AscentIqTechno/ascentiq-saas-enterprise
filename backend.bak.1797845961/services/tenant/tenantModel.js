import { getTenantConnection } from './tenantDb.js';

export async function getTenantModel(tenantId, modelName, schema) {
  const conn = await getTenantConnection(tenantId);
  return conn.models[modelName] || conn.model(modelName, schema);
}
