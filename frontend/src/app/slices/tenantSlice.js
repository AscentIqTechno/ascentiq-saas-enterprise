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
      // Auto-select first if none active
      if (!state.activeTenantId && action.payload.length > 0) {
        state.activeTenantId = action.payload[0]._id;
        state.activeTenant = action.payload[0];
        localStorage.setItem(TENANT_KEY, action.payload[0]._id);
      }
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
