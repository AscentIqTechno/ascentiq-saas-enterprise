import api, { unwrap } from './client.js';

export const publicApi = {
  config: (params = {}) => unwrap(api.get('/public/config', { params })),
};
