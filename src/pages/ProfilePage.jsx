import { useSelector } from 'react-redux'
import { Mail, Shield, Lock } from 'lucide-react'
import { Avatar } from '../components/layout/Sidebar'
import { getInitials } from '../utils/helpers'

export default function ProfilePage() {
  const user = useSelector((s) => s.auth.user)

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">

      {/* Avatar card */}
      <div className="card p-8 flex flex-col items-center text-center gap-4">
        <div className="relative">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-20 h-20 rounded-2xl object-cover shadow-card"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-brand-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-glow">
              {getInitials(user?.displayName)}
            </div>
          )}
          <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">{user?.displayName}</h2>
          <p className="text-sm text-surface-300 mt-0.5">{user?.email}</p>
          <span className="mt-2 inline-block badge badge-blue">Admin</span>
        </div>
      </div>

      {/* Info */}
      <div className="card p-6 space-y-1">
        <h3 className="text-sm font-bold text-slate-800 mb-3">Account Details</h3>
        {[
          { icon: Mail,   label: 'Email',       value: user?.email          },
          { icon: Shield, label: 'Role',         value: 'Administrator'      },
          { icon: Lock,   label: 'Login Method', value: 'Email & Password'   },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-4 py-3 border-b border-surface-100 last:border-0">
            <div className="w-9 h-9 bg-surface-50 rounded-xl flex items-center justify-center border border-surface-100 shrink-0">
              <Icon size={16} className="text-surface-300" />
            </div>
            <div>
              <p className="text-xs text-surface-300 font-medium">{label}</p>
              <p className="text-sm font-semibold text-slate-700">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-center text-surface-300">
        Your profile is securely stored in Firebase Authentication.
      </p>
    </div>
  )
}
