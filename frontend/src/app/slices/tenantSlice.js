import { createSlice } from '@reduxjs/toolkit';

const TENANT_KEY = 'ascentiq_active_tenant';

const initialState = {
  tenants: [],
  activeTenant: null,
  activeTenantId: localStorage.getItem(TENANT_KEY) || null,
  loading: false,
  error: null,
};

const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    setTenants: (state, action) => {
      state.tenants = action.payload;
      const list = action.payload || [];
      // If no active, or the stored id is stale (not in list), select first
      const hasActive = list.some((t) => t._id === state.activeTenantId);
      if (!hasActive && list.length > 0) {
        state.activeTenantId = list[0]._id;
        localStorage.setItem(TENANT_KEY, list[0]._id);
      }
      // Always re-sync activeTenant to the fresh object from the list
      const fresh = list.find((t) => t._id === state.activeTenantId);
      if (fresh) state.activeTenant = fresh;
    },
    setActiveTenant: (state, action) => {
      state.activeTenant = action.payload;
      state.activeTenantId = action.payload?._id || null;
      if (action.payload?._id) {
        localStorage.setItem(TENANT_KEY, action.payload._id);
      } else {
        localStorage.removeItem(TENANT_KEY);
      }
    },
    setLoading: (state, action) => { state.loading = action.payload; },
    setError: (state, action) => { state.error = action.payload; state.loading = false; },
    clearTenants: (state) => {
      state.tenants = [];
      state.activeTenant = null;
      state.activeTenantId = null;
      localStorage.removeItem(TENANT_KEY);
    },
  },
});

export const { setTenants, setActiveTenant, setLoading, setError, clearTenants } = tenantSlice.actions;

export const selectTenant = (state) => state.tenant;
export const selectActiveTenant = (state) => state.tenant.activeTenant;
export const selectActiveTenantId = (state) => state.tenant.activeTenantId;

export default tenantSlice.reducer;
