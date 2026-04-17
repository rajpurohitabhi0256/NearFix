// src/store/slices/providerSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  approveProvider  as fbApprove,
  rejectProvider   as fbReject,
  getAllProviders,
} from '../../services/firebase'

// ─── Thunks ───────────────────────────────────────────────────────────────────

/** Fetch ALL providers once (for the All Providers tab) */
export const fetchAllProviders = createAsyncThunk('providers/fetchAll', async () => {
  return getAllProviders()
})

/** Approve a single provider — sets status → 'active' in Firestore */
export const approveProvider = createAsyncThunk('providers/approve', async (id) => {
  await fbApprove(id)
  return id
})

/** Reject a single provider — sets status → 'rejected' in Firestore */
export const rejectProvider = createAsyncThunk(
  'providers/reject',
  async ({ id, reason }) => {
    await fbReject(id, reason)
    return { id, reason }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const providerSlice = createSlice({
  name: 'providers',
  initialState: {
    // pending list is driven by real-time Firestore listener (set via setPending)
    pending:  [],
    // allList is fetched on demand for the All Providers tab
    allList:  [],
    loading:  false,
    actionId: null,    // id of provider currently being approved/rejected (for spinner)
    error:    null,
  },
  reducers: {
    /** Called by real-time Firestore subscription in useProviders hook */
    setPendingProviders(state, { payload }) {
      state.pending = payload
    },
  },
  extraReducers: (b) => {
    // ── fetchAllProviders ──
    b
      .addCase(fetchAllProviders.pending,   (s) => { s.loading = true })
      .addCase(fetchAllProviders.fulfilled, (s, { payload }) => { s.allList = payload; s.loading = false })
      .addCase(fetchAllProviders.rejected,  (s, { error }) => { s.loading = false; s.error = error.message })

    // ── approveProvider ──
    b
      .addCase(approveProvider.pending, (s, { meta }) => { s.actionId = meta.arg })
      .addCase(approveProvider.fulfilled, (s, { payload: id }) => {
        // Remove from pending list immediately (real-time listener will also fire)
        s.pending  = s.pending.filter((p) => p.id !== id)
        // Update allList status if loaded
        const idx  = s.allList.findIndex((p) => p.id === id)
        if (idx !== -1) s.allList[idx] = { ...s.allList[idx], status: 'active' }
        s.actionId = null
      })
      .addCase(approveProvider.rejected, (s, { error }) => { s.actionId = null; s.error = error.message })

    // ── rejectProvider ──
    b
      .addCase(rejectProvider.pending, (s, { meta }) => { s.actionId = meta.arg.id })
      .addCase(rejectProvider.fulfilled, (s, { payload: { id } }) => {
        s.pending  = s.pending.filter((p) => p.id !== id)
        const idx  = s.allList.findIndex((p) => p.id === id)
        if (idx !== -1) s.allList[idx] = { ...s.allList[idx], status: 'rejected' }
        s.actionId = null
      })
      .addCase(rejectProvider.rejected, (s, { error }) => { s.actionId = null; s.error = error.message })
  },
})

export const { setPendingProviders } = providerSlice.actions
export default providerSlice.reducer
