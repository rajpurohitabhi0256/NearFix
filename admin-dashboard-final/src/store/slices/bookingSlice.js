// src/store/slices/bookingSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { acceptBooking as fbAccept, rejectBooking as fbReject } from '../../services/firebase'

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const acceptBooking = createAsyncThunk('bookings/accept', async (id) => {
  await fbAccept(id)
  return id
})

export const rejectBooking = createAsyncThunk(
  'bookings/reject',
  async ({ id, reason }) => {
    await fbReject(id, reason)
    return { id, reason }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    list:     [],   // driven by real-time Firestore listener
    loading:  false,
    actionId: null, // id of booking being accepted/rejected right now
    error:    null,
  },
  reducers: {
    /** Set by real-time onSnapshot listener in useBookings hook */
    setBookings(state, { payload }) {
      state.list = payload
    },
  },
  extraReducers: (b) => {
    // accept
    b
      .addCase(acceptBooking.pending,   (s, { meta }) => { s.actionId = meta.arg })
      .addCase(acceptBooking.fulfilled, (s, { payload: id }) => {
        const idx = s.list.findIndex((b) => b.id === id)
        if (idx !== -1) s.list[idx] = { ...s.list[idx], status: 'accepted' }
        s.actionId = null
      })
      .addCase(acceptBooking.rejected,  (s, { error }) => { s.actionId = null; s.error = error.message })

    // reject
    b
      .addCase(rejectBooking.pending,   (s, { meta }) => { s.actionId = meta.arg.id })
      .addCase(rejectBooking.fulfilled, (s, { payload: { id } }) => {
        const idx = s.list.findIndex((b) => b.id === id)
        if (idx !== -1) s.list[idx] = { ...s.list[idx], status: 'rejected' }
        s.actionId = null
      })
      .addCase(rejectBooking.rejected,  (s, { error }) => { s.actionId = null; s.error = error.message })
  },
})

export const { setBookings } = bookingSlice.actions
export default bookingSlice.reducer
