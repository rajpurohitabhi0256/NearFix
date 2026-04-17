import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthSync, useAuth } from './hooks/useAuth'
import DashboardLayout          from './layouts/DashboardLayout'
import LoginPage                from './pages/LoginPage'
import DashboardPage            from './pages/DashboardPage'
import ClientsPage              from './pages/ClientsPage'
import SettingsPage             from './pages/SettingsPage'
import ProfilePage              from './pages/ProfilePage'
import ProviderVerificationPage from './pages/ProviderVerificationPage'
import BookingsPage             from './pages/BookingsPage'
import Toast                    from './components/ui/Toast'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  useAuthSync()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index            element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="bookings"  element={<BookingsPage />} />
          <Route path="clients"   element={<ClientsPage />} />
          <Route path="providers" element={<ProviderVerificationPage />} />
          <Route path="settings"  element={<SettingsPage />} />
          <Route path="profile"   element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toast />
    </BrowserRouter>
  )
}
