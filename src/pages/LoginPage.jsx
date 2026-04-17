import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Zap, Mail, Lock, Eye, EyeOff, ShieldCheck, BarChart2, Users } from 'lucide-react'
import { loginWithEmail, clearError } from '../store/slices/authSlice'

const FEATURES = [
  { icon: BarChart2,   title: 'Live Analytics',  desc: 'Real-time revenue & traffic charts' },
  { icon: Users,       title: 'Client Manager',  desc: 'Full CRUD with search & filters'    },
  { icon: ShieldCheck, title: 'Secure Access',   desc: 'Only authorized administrators can access this panel' },
]

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, loading, error } = useSelector((s) => s.auth)

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [touched,  setTouched]  = useState({ email: false, password: false })

  // Already logged in → dashboard
  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  // Clear error when user types
  useEffect(() => {
    if (error) dispatch(clearError())
  }, [email, password])

  const emailOk  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const passOk   = password.length >= 6
  const canLogin = emailOk && passOk && !loading

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    if (!canLogin) return
    dispatch(loginWithEmail({ email: email.trim(), password }))
  }

  return (
    <div className="min-h-screen flex">

      {/* Left — brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-[460px] shrink-0 bg-indigo-600 p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500 rounded-full opacity-40" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-800 rounded-full opacity-50 translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Zap size={20} className="text-white" fill="white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">Nearfix Admin</span>
        </div>

        <div className="relative space-y-6">
          <h2 className="text-3xl font-extrabold leading-tight">
            Admin Panel<br />Built For You
          </h2>
          <p className="text-indigo-200 text-sm leading-relaxed">
            Only authorized admins can access this dashboard.
          </p>
          <div className="space-y-4 pt-2">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
                  <Icon size={17} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm">{title}</p>
                  <p className="text-indigo-200 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-indigo-300">
          © {new Date().getFullYear()} Nearfix Admin. All rights reserved by JSH Developer Group.
        </p>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Zap size={17} className="text-white" fill="white" />
            </div>
            <span className="text-xl font-extrabold text-slate-800">
              Nearfix <span className="text-indigo-600">Admin</span>
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-800">Admin Login</h1>
          <p className="text-sm text-slate-400 mt-1.5 mb-8">
            Enter your registered email and password
          </p>

          {/* Firebase error */}
          {error && (
            <div className="mb-5 flex items-start gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <span className="text-red-500 shrink-0 mt-0.5">⚠️</span>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  placeholder="admin@example.com"
                  autoComplete="email"
                  className={`w-full pl-10 pr-4 py-3 text-sm bg-white border rounded-xl outline-none transition-all
                    placeholder:text-slate-300
                    ${touched.email && !emailOk
                      ? 'border-red-300 focus:ring-2 focus:ring-red-100'
                      : 'border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400'
                    }`}
                />
              </div>
              {touched.email && !emailOk && (
                <p className="mt-1.5 text-xs text-red-500">Please enter a valid email address</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full pl-10 pr-11 py-3 text-sm bg-white border rounded-xl outline-none transition-all
                    placeholder:text-slate-300
                    ${touched.password && !passOk
                      ? 'border-red-300 focus:ring-2 focus:ring-red-100'
                      : 'border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400'
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {touched.password && !passOk && (
                <p className="mt-1.5 text-xs text-red-500">Password must be at least 6 characters</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!canLogin}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold text-sm py-3.5 rounded-xl
                hover:bg-indigo-700 active:scale-[0.98] transition-all duration-150
                disabled:opacity-50 disabled:cursor-not-allowed shadow-sm mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock size={15} />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Info note */}
          <div className="mt-8 p-3.5 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2.5">
            <ShieldCheck size={15} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 leading-relaxed">
              <strong>Only registered admins</strong> can log in. Contact your system administrator for access.
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}
