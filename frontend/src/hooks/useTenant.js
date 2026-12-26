import { useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { tenantApi } from '../api/tenantApi.js';
import {
  setTenants, setActiveTenant, clearTenants, setLoading,
} from '../app/slices/tenantSlice.js';
import { useAuth } from './useAuth.js';

export function useTenant() {
  const dispatch = useDispatch();
  const tenantSlice = useSelector((s) => s.tenant);
  const tenant =
    tenantSlice.tenants.find((t) => t._id === tenantSlice.activeTenantId) ||
    tenantSlice.activeTenant ||
    null;
  const { isAuthenticated } = useAuth();

  const loadTenants = useCallback(async () => {
    if (!isAuthenticated) return;
    dispatch(setLoading(true));
    try {
      const res = await tenantApi.list();
      dispatch(setTenants(res.data.tenants));
    } catch (err) {
      console.error('Failed to load tenants:', err);
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch, isAuthenticated]);

  const switchTenant = useCallback(async (t) => {
    dispatch(setActiveTenant(t));
    try { await tenantApi.switch(t._id); } catch {}
  }, [dispatch]);

  const clear = useCallback(() => dispatch(clearTenants()), [dispatch]);

  useEffect(() => {
    if (isAuthenticated) loadTenants();
    else clear();
  }, [isAuthenticated, loadTenants, clear]);

  return {
    ...tenant,
    tenant,   // alias so destructuring { tenant } works
    tenants: tenantSlice.tenants,
    activeTenant: tenantSlice.activeTenant,
    activeTenantId: tenantSlice.activeTenantId,
    loading: tenantSlice.loading,
    error: tenantSlice.error,
    loadTenants,
    switchTenant,
    clear,
  };
}
