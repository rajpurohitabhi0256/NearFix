import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { subscribePendingProviders } from '../services/firebase'
import { setPendingProviders } from '../store/slices/providerSlice'

export function useProvidersSync() {
  const dispatch = useDispatch()

  useEffect(() => {
    try {
      const unsub = subscribePendingProviders((providers) => {
        dispatch(setPendingProviders(providers))
      })
      return () => unsub()
    } catch (e) {
      console.warn('[useProvidersSync] Firebase not configured:', e.message)
    }
  }, [dispatch])
}
