// src/hooks/useBookings.js
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { subscribeAllBookings } from '../services/firebase'
import { setBookings } from '../store/slices/bookingSlice'

/** Real-time Firestore listener — syncs bookings collection into Redux */
export function useBookingsSync() {
  const dispatch = useDispatch()

  useEffect(() => {
    try {
      const unsub = subscribeAllBookings((bookings) => {
        dispatch(setBookings(bookings))
      })
      return () => unsub()
    } catch (e) {
      console.warn('[useBookingsSync] Firebase not configured:', e.message)
    }
  }, [dispatch])
}
