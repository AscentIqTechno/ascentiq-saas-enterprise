import api, { unwrap } from './client.js';

export const uploadApi = {
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return unwrap(api.post('/upload/avatar', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }));
  },

  deleteAvatar: () =>
    unwrap(api.delete('/upload/avatar')),

  uploadTenantLogo: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return unwrap(api.post('/upload/logo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }));
  },
};
