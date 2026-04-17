import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen:  true,
    mobileSidebar: false,
    modal: { type: null, data: null },   // type: 'addClient' | 'editClient' | 'deleteClient'
    toast: null,                          // { message, type: 'success'|'error'|'info' }
  },
  reducers: {
    toggleSidebar(state)          { state.sidebarOpen = !state.sidebarOpen },
    setMobileSidebar(state, { payload }) { state.mobileSidebar = payload },
    openModal(state, { payload }) { state.modal = payload },
    closeModal(state)             { state.modal = { type: null, data: null } },
    showToast(state, { payload }) { state.toast = payload },
    clearToast(state)             { state.toast = null },
  },
})

export const { toggleSidebar, setMobileSidebar, openModal, closeModal, showToast, clearToast } = uiSlice.actions
export default uiSlice.reducer
