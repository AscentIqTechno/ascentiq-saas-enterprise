import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import tenantReducer from './slices/tenantSlice.js';
import uiReducer from './slices/uiSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tenant: tenantReducer,
    ui: uiReducer,
  },
  devTools: import.meta.env.MODE !== 'production',
});
