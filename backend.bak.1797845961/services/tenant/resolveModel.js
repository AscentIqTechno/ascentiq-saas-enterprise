import { getTenantConnection } from './tenantDb.js';

export async function resolveModel(tenantId, name, BaseModel) {
  const conn = await getTenantConnection(tenantId);
  return conn.models[name] || conn.model(name, BaseModel.schema);
}

export async function resolveModels(tenantId, specs) {
  const conn = await getTenantConnection(tenantId);
  const out = {};
  for (const [name, BaseModel] of Object.entries(specs)) {
    out[name] = conn.models[name] || conn.model(name, BaseModel.schema);
  }
  return out;
}
