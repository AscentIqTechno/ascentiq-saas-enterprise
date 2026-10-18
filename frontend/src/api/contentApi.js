import api, { unwrap } from './client.js';

export const contentApi = {
  list: () => unwrap(api.get('/cms')),
  get: (key) => unwrap(api.get(`/cms/${key}`)),
  updateDraft: (key, payload) => unwrap(api.patch(`/cms/${key}`, { patch: payload })),
  publish: (key, message = '') => unwrap(api.post(`/cms/${key}/publish`, { message })),
  revisions: (key) => unwrap(api.get(`/cms/${key}/revisions`)),
  revert: (key, version) => unwrap(api.post(`/cms/${key}/revert`, { version })),
};
