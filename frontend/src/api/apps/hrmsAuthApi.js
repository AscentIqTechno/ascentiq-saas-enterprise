import hrmsClient, { unwrap } from './hrmsClient.js';

const HRMS_TOKEN_KEY = 'hrms_token';

export const hrmsAuthApi = {
  setToken(token) {
    if (token) {
      localStorage.setItem(HRMS_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(HRMS_TOKEN_KEY);
    }
  },

  getToken() {
    return localStorage.getItem(HRMS_TOKEN_KEY);
  },

  register: (payload) => unwrap(hrmsClient.post('/apps/hrms/auth/register', payload)),
  login: (payload) => unwrap(hrmsClient.post('/apps/hrms/auth/login', payload)),
  logout: () => unwrap(hrmsClient.post('/apps/hrms/auth/logout')),
  me: () => unwrap(hrmsClient.get('/apps/hrms/auth/me')),
  updateMe: (payload) => unwrap(hrmsClient.patch('/apps/hrms/auth/me', payload)),
  changePassword: (payload) => unwrap(hrmsClient.patch('/apps/hrms/auth/password', payload)),
};

export default hrmsAuthApi;
