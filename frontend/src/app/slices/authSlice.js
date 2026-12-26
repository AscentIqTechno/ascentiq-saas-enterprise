import { createSlice } from '@reduxjs/toolkit';

const TOKEN_KEY = 'ascentiq_access_token';
const REFRESH_KEY = 'ascentiq_refresh_token';
const SESSION_KEY = 'ascentiq_session_token';
const USER_KEY = 'ascentiq_cached_user';

const readCachedUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const initialState = {
  user: readCachedUser(),
  accessToken: localStorage.getItem(TOKEN_KEY) || null,
  refreshToken: localStorage.getItem(REFRESH_KEY) || null,
  sessionToken: localStorage.getItem(SESSION_KEY) || null,
  // optimistic — will be verified on app boot
  isAuthenticated: !!localStorage.getItem(TOKEN_KEY),
  bootstrapped: false, // true once we've checked with the server
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, accessToken, refreshToken, sessionToken } = action.payload || {};
      if (user) {
        state.user = user;
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }
      if (accessToken) {
        state.accessToken = accessToken;
        localStorage.setItem(TOKEN_KEY, accessToken);
      }
      if (refreshToken) {
        state.refreshToken = refreshToken;
        localStorage.setItem(REFRESH_KEY, refreshToken);
      }
      if (sessionToken) {
        state.sessionToken = sessionToken;
        localStorage.setItem(SESSION_KEY, sessionToken);
      }
      state.isAuthenticated = true;
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      if (action.payload) {
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload));
      }
    },
    setBootstrapped: (state) => {
      state.bootstrapped = true;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.sessionToken = null;
      state.isAuthenticated = false;
      state.bootstrapped = true;
      state.error = null;
      state.loading = false;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem('ascentiq_active_tenant');
    },
  },
});

export const {
  setCredentials,
  setUser,
  setBootstrapped,
  setLoading,
  setError,
  logout,
} = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectBootstrapped = (state) => state.auth.bootstrapped;
export const selectAccessToken = (state) => state.auth.accessToken;

export default authSlice.reducer;
