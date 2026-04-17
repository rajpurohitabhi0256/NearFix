import { configureStore } from '@reduxjs/toolkit'
import authReducer     from './slices/authSlice'
import clientReducer   from './slices/clientSlice'
import statsReducer    from './slices/statsSlice'
import uiReducer       from './slices/uiSlice'
import providerReducer from './slices/providerSlice'
import bookingReducer  from './slices/bookingSlice'

export const store = configureStore({
  reducer: {
    auth:      authReducer,
    clients:   clientReducer,
    stats:     statsReducer,
    ui:        uiReducer,
    providers: providerReducer,
    bookings:  bookingReducer,
  },
  middleware: (getDefault) =>
    getDefault({ serializableCheck: { ignoredPaths: ['auth.user'] } }),
})
