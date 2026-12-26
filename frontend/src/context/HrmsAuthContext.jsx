import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { hrmsAuthApi } from '../api/apps/hrmsAuthApi.js';

const HrmsAuthContext = createContext(null);

export function HrmsAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isAuthenticated = !!user;

  // Bootstrap on mount — runs only once
  useEffect(() => {
    const token = hrmsAuthApi.getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    hrmsAuthApi
      .me()
      .then((res) => {
        if (cancelled) return;
        const payload = res?.data || res;
        setUser(payload?.user || null);
        setTenant(payload?.tenant || null);
      })
      .catch(() => {
        if (cancelled) return;
        // Invalid token → clear
        hrmsAuthApi.setToken(null);
        setUser(null);
        setTenant(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);   // ← run once

  const login = useCallback(async (email, password, slug) => {
    const res = await hrmsAuthApi.login({ email, password, ...(slug ? { slug } : {}) });
    const payload = res?.data || res;
    if (payload?.token) hrmsAuthApi.setToken(payload.token);
    setUser(payload?.user || null);

    // Fetch tenant
    try {
      const me = await hrmsAuthApi.me();
      setTenant(me?.data?.tenant || me?.tenant || null);
    } catch {
      // ignore
    }
    return payload;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await hrmsAuthApi.register(payload);
    const data = res?.data || res;
    if (data?.token) hrmsAuthApi.setToken(data.token);
    setUser(data?.user || null);
    setTenant(data?.tenant || null);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await hrmsAuthApi.logout();
    } catch {
      // ignore
    }
    hrmsAuthApi.setToken(null);
    setUser(null);
    setTenant(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((u) => (u ? { ...u, ...patch } : u));
  }, []);

  const value = {
    user,
    tenant,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
  };

  return <HrmsAuthContext.Provider value={value}>{children}</HrmsAuthContext.Provider>;
}

export function useHrmsAuth() {
  const ctx = useContext(HrmsAuthContext);
  if (!ctx) throw new Error('useHrmsAuth must be used within HrmsAuthProvider');
  return ctx;
}

export default HrmsAuthContext;
