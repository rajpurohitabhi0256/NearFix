import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { signInWithEmail, logOut, createUserProfile } from '../../services/firebase'

export const loginWithEmail = createAsyncThunk(
  'auth/loginWithEmail',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const result = await signInWithEmail(email, password)
      const u = result.user
      try {
        await createUserProfile(u.uid, {
          displayName: u.displayName || email.split('@')[0],
          email: u.email,
          photoURL: u.photoURL || null,
        })
      } catch (_) { /* Firestore error — ignore, login still works */ }
      return {
        uid:         u.uid,
        displayName: u.displayName || email.split('@')[0],
        email:       u.email,
        photoURL:    u.photoURL || null,
      }
    } catch (err) {
      return rejectWithValue(getErrorMessage(err.code))
    }
  }
)

export const logout = createAsyncThunk('auth/logout', async () => {
  await logOut()
})

function getErrorMessage(code) {
  const map = {
    'auth/user-not-found':       'This email is not registered. Please contact your administrator.',
    'auth/wrong-password':       'Incorrect password. Please try again.',
    'auth/invalid-email':        'Invalid email format.',
    'auth/invalid-credential':   'Invalid email or password.',
    'auth/too-many-requests':    'Too many failed attempts. Please try again later.',
    'auth/user-disabled':        'This account has been disabled.',
    'auth/network-request-failed': 'Network error. Please check your internet connection.',
  }
  return map[code] || 'Login failed. Please check your email and password.'
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:    null,
    loading: false,   // ← FALSE by default — no spinner on load
    checked: false,   // ← has Firebase checked session yet?
    error:   null,
  },
  reducers: {
    setUser(state, { payload }) {
      state.user    = payload
      state.loading = false
      state.checked = true
    },
    clearUser(state) {
      state.user    = null
      state.loading = false
      state.checked = true
    },
    clearError(state) { state.error = null },
  },
  extraReducers: (b) => {
    b
      .addCase(loginWithEmail.pending,   (s) => { s.loading = true;  s.error = null })
      .addCase(loginWithEmail.fulfilled, (s, { payload }) => {
        s.user = payload; s.loading = false; s.checked = true
      })
      .addCase(loginWithEmail.rejected,  (s, { payload }) => {
        s.loading = false; s.error = payload
      })
      .addCase(logout.fulfilled, (s) => {
        s.user = null; s.loading = false; s.checked = true
      })
  },
})

export const { setUser, clearUser, clearError } = authSlice.actions
export default authSlice.reducer
