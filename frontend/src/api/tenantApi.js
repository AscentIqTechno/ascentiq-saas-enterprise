import api, { unwrap } from './client.js';

export const tenantApi = {
  // Tenants
  list: () => unwrap(api.get('/tenants')),
  create: (payload) => unwrap(api.post('/tenants', payload)),
  getCurrent: () => unwrap(api.get('/tenants/current')),
  updateCurrent: (payload) => unwrap(api.patch('/tenants/current', payload)),
  switch: (tenantId) => unwrap(api.post('/tenants/switch', { tenantId })),

  // Apps
  listAvailableApps: () => unwrap(api.get('/tenants/apps/available')),
  listActiveApps: () => unwrap(api.get('/tenants/current/apps')),
  activateApp: (appSlug, planSlug) =>
    unwrap(api.post('/tenants/current/apps', { appSlug, planSlug })),
  deactivateApp: (appSlug) => unwrap(api.delete(`/tenants/current/apps/${appSlug}`)),

  // Members
  listMembers: () => unwrap(api.get('/tenants/current/members')),
  inviteMember: (payload) => unwrap(api.post('/tenants/current/members', payload)),
  removeMember: (userId) => unwrap(api.delete(`/tenants/current/members/${userId}`)),
  resetMemberPassword: (userId) => unwrap(api.post(`/tenants/current/members/${userId}/reset-password`)),
  toggleMemberActive: (userId, isActive) => unwrap(api.patch(`/tenants/current/members/${userId}/active`, { isActive })),
  listInvitations: () => unwrap(api.get('/tenants/current/invitations')),
  revokeInvitation: (id) => unwrap(api.delete(`/tenants/current/invitations/${id}`)),
};
