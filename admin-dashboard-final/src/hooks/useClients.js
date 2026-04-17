import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { subscribeClients } from '../services/firebase'
import { setClients } from '../store/slices/clientSlice'

export function useClientsSync(uid) {
  const dispatch = useDispatch()

  useEffect(() => {
    if (!uid) return
    try {
      const unsub = subscribeClients(uid, (data) => dispatch(setClients(data)))
      return () => unsub()
    } catch (e) {
      console.warn('[useClientsSync] Firebase not configured:', e.message)
    }
  }, [uid, dispatch])
}
