import api, { unwrap } from './client.js';

export const plansApi = {
  list: (params = {}) => unwrap(api.get('/plans', { params })),
  get: (slug) => unwrap(api.get(`/plans/${slug}`)),
};
