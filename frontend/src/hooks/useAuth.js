import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi.js';
import {
  setCredentials,
  setUser,
  logout as logoutAction,
  setLoading,
  setError,
} from '../app/slices/authSlice.js';

export function useAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((s) => s.auth);

  const login = useCallback(async (email, password) => {
    dispatch(setLoading(true));
    try {
      const res = await authApi.login({ email, password });
      dispatch(setCredentials(res.data));
      return res.data;
    } catch (err) {
      dispatch(setError(err?.response?.data?.message || 'Login failed'));
      throw err;
    }
  }, [dispatch]);

  const signup = useCallback(async (payload) => {
    dispatch(setLoading(true));
    try {
      const res = await authApi.signup(payload);
      dispatch(setCredentials(res.data));
      return res.data;
    } catch (err) {
      dispatch(setError(err?.response?.data?.message || 'Signup failed'));
      throw err;
    }
  }, [dispatch]);

  const logout = useCallback(async () => {
    try {
      if (auth.sessionToken) {
        await authApi.logout(auth.sessionToken);
      }
    } catch {
      // ignore — we clear local state anyway
    }
    dispatch(logoutAction());
    // Always go to homepage after logout
    navigate('/', { replace: true });
  }, [dispatch, navigate, auth.sessionToken]);

  const refreshMe = useCallback(async () => {
    try {
      const res = await authApi.me();
      dispatch(setUser(res?.data?.user));
      return res.data;
    } catch (err) {
      dispatch(logoutAction());
      throw err;
    }
  }, [dispatch]);

  return {
    ...auth,
    login,
    signup,
    logout,
    refreshMe,
  };
}
