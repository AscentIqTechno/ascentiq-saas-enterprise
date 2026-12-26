import api, { unwrap } from './client.js';

export const contentApi = {
  list: (locale = 'en') => unwrap(api.get('/cms', { params: { locale } })),
  get: (key, locale = 'en') => unwrap(api.get(`/cms/${key}`, { params: { locale } })),
  updateDraft: (key, payload, locale = 'en') => unwrap(api.patch(`/cms/${key}`, { locale, patch: payload })),
  publish: (key, locale = 'en', message = '') => unwrap(api.post(`/cms/${key}/publish`, { locale, message })),
  revisions: (key, locale = 'en') => unwrap(api.get(`/cms/${key}/revisions`, { params: { locale } })),
  revert: (key, version, locale = 'en') => unwrap(api.post(`/cms/${key}/revert`, { version, locale })),
};
