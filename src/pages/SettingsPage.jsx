import { useState } from 'react'
import { Bell, Moon, Globe, Shield, ChevronRight } from 'lucide-react'
import { useToast } from '../hooks/useToast'

const SECTIONS = [
  {
    title: 'Notifications',
    icon: Bell,
    settings: [
      { id: 'emailNotif',   label: 'Email notifications',     desc: 'Receive updates via email'     },
      { id: 'pushNotif',    label: 'Push notifications',      desc: 'Browser push alerts'           },
      { id: 'weeklyReport', label: 'Weekly digest',           desc: 'Summary every Monday morning'  },
    ],
  },
  {
    title: 'Appearance',
    icon: Moon,
    settings: [
      { id: 'darkMode',   label: 'Dark mode',         desc: 'Switch to dark theme (coming soon)' },
      { id: 'compactNav', label: 'Compact sidebar',   desc: 'Collapse sidebar by default'         },
    ],
  },
  {
    title: 'Privacy & Security',
    icon: Shield,
    settings: [
      { id: 'twoFactor',   label: 'Two-factor auth',  desc: 'Require 2FA on login'    },
      { id: 'sessionLog',  label: 'Session logging',  desc: 'Log all login activity'  },
    ],
  },
]

export default function SettingsPage() {
  const toast = useToast()
  const [toggles, setToggles] = useState({
    emailNotif:   true,
    pushNotif:    false,
    weeklyReport: true,
    darkMode:     false,
    compactNav:   false,
    twoFactor:    false,
    sessionLog:   true,
  })

  const flip = (id) => {
    setToggles((t) => ({ ...t, [id]: !t[id] }))
    toast('Setting updated', 'success')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">
      <div>
        <h2 className="text-xl font-extrabold text-slate-800">Settings</h2>
        <p className="text-sm text-surface-300 mt-0.5">Manage your preferences and account settings</p>
      </div>

      {SECTIONS.map(({ title, icon: Icon, settings }) => (
        <div key={title} className="card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-100 bg-surface-50">
            <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
              <Icon size={16} className="text-brand-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          </div>

          <div className="divide-y divide-surface-100">
            {settings.map(({ id, label, desc }) => (
              <div key={id} className="flex items-center justify-between px-5 py-4 hover:bg-surface-50 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{label}</p>
                  <p className="text-xs text-surface-300 mt-0.5">{desc}</p>
                </div>
                <Toggle on={toggles[id]} onChange={() => flip(id)} />
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Danger zone */}
      <div className="card border-red-100">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-red-50 bg-red-50/50">
          <h3 className="text-sm font-bold text-red-600">Danger Zone</h3>
        </div>
        <div className="px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-700">Delete account</p>
            <p className="text-xs text-surface-300 mt-0.5">Permanently delete your account and all data</p>
          </div>
          <button className="btn-danger text-xs px-3 py-2">Delete account</button>
        </div>
      </div>
    </div>
  )
}

function Toggle({ on, onChange }) {
  return (
    <button
      onClick={onChange}
      className={`relative w-10 h-6 rounded-full transition-colors duration-200 shrink-0 ${on ? 'bg-brand-600' : 'bg-surface-200'}`}
    >
      <span
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-1'}`}
      />
    </button>
  )
}
