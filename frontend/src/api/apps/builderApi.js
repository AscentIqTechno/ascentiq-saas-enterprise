import api, { unwrap } from '../client.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const builderApi = {
  templates: () => unwrap(api.get('/apps/builder/templates')),

  listSites: () => unwrap(api.get('/apps/builder/sites')),
  createSite: (payload) => unwrap(api.post('/apps/builder/sites', payload)),
  getSite: (id) => unwrap(api.get(`/apps/builder/sites/${id}`)),
  updateSite: (id, payload) => unwrap(api.patch(`/apps/builder/sites/${id}`, payload)),
  updateTheme: (id, theme) => unwrap(api.patch(`/apps/builder/sites/${id}/theme`, { theme })),
  deleteSite: (id) => unwrap(api.delete(`/apps/builder/sites/${id}`)),

  listVersions: (id) => unwrap(api.get(`/apps/builder/sites/${id}/versions`)),
  generate: (id, changelog = '') =>
    unwrap(api.post(`/apps/builder/sites/${id}/generate`, { changelog })),

  // Download with auth header
  download: async (siteId, version) => {
    const res = await api.get(
      `/apps/builder/sites/${siteId}/versions/${version}/download`,
      { responseType: 'blob' }
    );
    return res.data;
  },

  // Preview URL (opens in new tab or iframe)
  previewUrl: (siteId) => {
    const token = localStorage.getItem('ascentiq_access_token');
    const tenantId = localStorage.getItem('ascentiq_active_tenant');
    // Note: this URL requires auth header — for iframe we pass via query + accept on backend side later
    return `${API_BASE}/apps/builder/sites/${siteId}/preview`;
  },

  // AI generation (create new site with AI)
  aiGenerate: (payload) => unwrap(api.post('/apps/builder/ai/generate', payload)),

  // Content editor
  getContent: (id) => unwrap(api.get(`/apps/builder/sites/${id}/content`)),
  updateContent: (id, payload) => unwrap(api.patch(`/apps/builder/sites/${id}/content`, payload)),
  aiEdit: (id, instructions) => unwrap(api.post(`/apps/builder/sites/${id}/ai-edit`, { instructions })),
};
