import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { showToast, clearToast } from '../store/slices/uiSlice'

export function useToast() {
  const dispatch = useDispatch()

  const toast = useCallback((message, type = 'success') => {
    dispatch(showToast({ message, type }))
    setTimeout(() => dispatch(clearToast()), 3500)
  }, [dispatch])

  return toast
}
