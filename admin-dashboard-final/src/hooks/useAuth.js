import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { onAuthChange } from '../services/firebase'
import { setUser, clearUser } from '../store/slices/authSlice'

export function useAuthSync() {
  const dispatch = useDispatch()

  useEffect(() => {
    let unsub = () => {}
    try {
      unsub = onAuthChange((firebaseUser) => {
        if (firebaseUser) {
          dispatch(setUser({
            uid:         firebaseUser.uid,
            displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            email:       firebaseUser.email,
            photoURL:    firebaseUser.photoURL || null,
          }))
        } else {
          dispatch(clearUser())
        }
      })
    } catch (e) {
      // Firebase not configured — just mark as checked so app renders
      dispatch(clearUser())
    }
    return () => unsub()
  }, [dispatch])
}

export function useAuth() {
  return useSelector((s) => s.auth)
}
