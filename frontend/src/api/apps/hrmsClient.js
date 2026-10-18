import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const HRMS_TOKEN_KEY = 'hrms_token';

/**
 * HRMS-specific axios instance.
 * Attaches the HRMS token (not platform token) to every request.
 */
export const hrmsClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 60000,
});

// Attach HRMS token
hrmsClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(HRMS_TOKEN_KEY);
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 → clear HRMS token
hrmsClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(HRMS_TOKEN_KEY);
    }
    return Promise.reject(error);
  }
);

export const unwrap = (promise) => promise.then((res) => res.data);

export const getErrMsg = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong';

export default hrmsClient;
