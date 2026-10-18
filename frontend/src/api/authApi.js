import api, { unwrap } from './client.js';

export const authApi = {
  signup: (payload) => unwrap(api.post('/auth/signup', payload)),
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  logout: (sessionToken) => unwrap(api.post('/auth/logout', { sessionToken })),
  refresh: (refreshToken) => unwrap(api.post('/auth/refresh', { refreshToken })),
  me: () => unwrap(api.get('/auth/me')),
  updateProfile: (payload) => unwrap(api.patch('/auth/me', payload)),
  changePassword: (payload) => unwrap(api.post('/auth/password/change', payload)),
  forgotPassword: (email) => unwrap(api.post('/auth/password/forgot', { email })),
  resetPassword: (payload) => unwrap(api.post('/auth/password/reset', payload)),
  sendOtp: (payload) => unwrap(api.post('/auth/otp/send', payload)),
  verifyOtp: (payload) => unwrap(api.post('/auth/otp/verify', payload)),
  sessions: () => unwrap(api.get('/auth/sessions')),
  revokeSession: (id) => unwrap(api.delete(`/auth/sessions/${id}`)),
  revokeAllSessions: () => unwrap(api.delete('/auth/sessions')),
};
