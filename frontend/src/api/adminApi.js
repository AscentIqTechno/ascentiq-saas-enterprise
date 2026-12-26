import api, { unwrap } from './client.js';

export const adminApi = {
  getSettings: () => unwrap(api.get('/admin/settings')),
  updateSettings: (payload) => unwrap(api.patch('/admin/settings', payload)),
  getStats: () => unwrap(api.get('/admin/stats')),

  listTenants: () => unwrap(api.get('/admin/tenants')),
  getTenant: (id) => unwrap(api.get(`/admin/tenants/${id}`)),
  createTenant: (payload) => unwrap(api.post('/admin/tenants', payload)),
  updateTenant: (id, payload) => unwrap(api.patch(`/admin/tenants/${id}`, payload)),
  toggleTenant: (id) => unwrap(api.post(`/admin/tenants/${id}/toggle`)),
  deleteTenant: (id) => unwrap(api.delete(`/admin/tenants/${id}`)),

  listUsers: () => unwrap(api.get('/admin/users')),
  getUser: (id) => unwrap(api.get(`/admin/users/${id}`)),
  createUser: (payload) => unwrap(api.post('/admin/users', payload)),
  updateUser: (id, payload) => unwrap(api.patch(`/admin/users/${id}`, payload)),
  toggleUser: (id) => unwrap(api.post(`/admin/users/${id}/toggle`)),
  deleteUser: (id) => unwrap(api.delete(`/admin/users/${id}`)),
  notificationsHistory: () => unwrap(api.get('/admin/notifications/history')),
  broadcastNotification: (payload) => unwrap(api.post('/admin/notifications/broadcast', payload)),
};
