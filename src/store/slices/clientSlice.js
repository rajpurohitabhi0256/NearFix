import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  addClient as fbAdd,
  updateClient as fbUpdate,
  deleteClient as fbDelete,
  getClients,
} from '../../services/firebase'

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchClients = createAsyncThunk('clients/fetch', async (uid) => {
  return getClients(uid)
})

export const createClient = createAsyncThunk('clients/create', async ({ uid, data }) => {
  const ref = await fbAdd(uid, data)
  return { id: ref.id, ...data, uid, status: data.status || 'active' }
})

export const editClient = createAsyncThunk('clients/edit', async ({ id, data }) => {
  await fbUpdate(id, data)
  return { id, data }
})

export const removeClient = createAsyncThunk('clients/remove', async (id) => {
  await fbDelete(id)
  return id
})

// ─── Slice ────────────────────────────────────────────────────────────────────

const clientSlice = createSlice({
  name: 'clients',
  initialState: {
    list:    [],
    loading: false,
    error:   null,
  },
  reducers: {
    // Used by real-time listener
    setClients(state, { payload }) { state.list = payload },
  },
  extraReducers: (b) => {
    b
      .addCase(fetchClients.pending,   (s) => { s.loading = true })
      .addCase(fetchClients.fulfilled, (s, { payload }) => { s.list = payload; s.loading = false })
      .addCase(fetchClients.rejected,  (s, { error }) => { s.loading = false; s.error = error.message })

      .addCase(createClient.fulfilled, (s, { payload }) => { s.list.unshift(payload) })

      .addCase(editClient.fulfilled, (s, { payload: { id, data } }) => {
        const idx = s.list.findIndex((c) => c.id === id)
        if (idx !== -1) s.list[idx] = { ...s.list[idx], ...data }
      })

      .addCase(removeClient.fulfilled, (s, { payload: id }) => {
        s.list = s.list.filter((c) => c.id !== id)
      })
  },
})

export const { setClients } = clientSlice.actions
export default clientSlice.reducer
