import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  toasts: [],
  modal: null,
  sidebarOpen: false,
  theme: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    pushToast: (state, action) => {
      const id = Date.now() + Math.random();
      state.toasts.push({ id, ...action.payload });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    openModal: (state, action) => { state.modal = action.payload; },
    closeModal: (state) => { state.modal = null; },
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setTheme: (state, action) => { state.theme = action.payload; },
  },
});

export const {
  pushToast, removeToast,
  openModal, closeModal,
  toggleSidebar, setTheme,
} = uiSlice.actions;

export const selectToasts = (state) => state.ui.toasts;
export const selectTheme = (state) => state.ui.theme;

export default uiSlice.reducer;
