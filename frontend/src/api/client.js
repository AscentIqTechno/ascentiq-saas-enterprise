import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  timeout: 180000,
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request: attach JWT + tenant ──
api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  const token = localStorage.getItem('ascentiq_access_token');
  const tenantId = localStorage.getItem('ascentiq_active_tenant');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (tenantId && !config.headers['X-Tenant-Id']) config.headers['X-Tenant-Id'] = tenantId;
  return config;
});

// ── Response: refresh on 401 ──
let isRefreshing = false;
let pendingQueue = [];

const processQueue = (error, token = null) => {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  pendingQueue = [];
};

const redirectToLogin = () => {
  // Clear everything
  localStorage.removeItem('ascentiq_access_token');
  localStorage.removeItem('ascentiq_refresh_token');
  localStorage.removeItem('ascentiq_session_token');
  localStorage.removeItem('ascentiq_cached_user');
  localStorage.removeItem('ascentiq_active_tenant');

  // Tell the app
  window.dispatchEvent(new Event('auth:logout'));

  // Redirect based on route
  const path = window.location.pathname;
  if (path.startsWith('/admin')) {
    window.location.href = '/admin/login';
  } else {
    window.location.href = '/login';
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // Never retry auth endpoints (login, refresh, signup)
    const isAuthEndpoint = original.url?.includes('/auth/');

    if (status === 401 && !original._retry && !isAuthEndpoint) {
      const refreshToken = localStorage.getItem('ascentiq_refresh_token');

      if (!refreshToken) {
        redirectToLogin();
        return Promise.reject(error);
      }

      // If refresh already in flight, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        const newToken = data?.data?.accessToken;
        const newRefresh = data?.data?.refreshToken;

        if (!newToken) throw new Error('No token in refresh response');

        localStorage.setItem('ascentiq_access_token', newToken);
        if (newRefresh) localStorage.setItem('ascentiq_refresh_token', newRefresh);

        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);

        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        redirectToLogin();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    // Non-401 or auth endpoints
    if (status === 401 && isAuthEndpoint) {
      redirectToLogin();
    }

    return Promise.reject(error);
  }
);

// Unwrap envelope
export const unwrap = (promise) => promise.then((res) => res.data);

// Error message helper
export const getErrMsg = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong';

export default api;
