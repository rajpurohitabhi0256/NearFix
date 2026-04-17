import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { Menu, Bell, Search } from 'lucide-react'
import { setMobileSidebar } from '../../store/slices/uiSlice'
import { Avatar } from './Sidebar'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/clients':   'Clients',
  '/providers': 'Provider Verification',
  '/profile':   'Profile',
  '/settings':  'Settings',
}

export default function Topbar() {
  const dispatch = useDispatch()
  const location = useLocation()
  const user     = useSelector((s) => s.auth.user)
  const title    = PAGE_TITLES[location.pathname] || 'Nearfix Admin'
  const name     = user?.displayName || user?.email || 'Admin'

  return (
    <header className="h-[68px] bg-white border-b border-surface-100 flex items-center gap-4 px-4 sm:px-6 lg:px-8 shrink-0 z-10">

      {/* Mobile hamburger */}
      <button
        className="lg:hidden p-2 rounded-xl hover:bg-surface-100 text-surface-300 hover:text-slate-700 transition-colors"
        onClick={() => dispatch(setMobileSidebar(true))}
      >
        <Menu size={20} />
      </button>

      {/* Title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold text-slate-800 truncate">{title}</h1>
        <p className="text-xs text-surface-300 hidden sm:block">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
          })}
        </p>
      </div>

      {/* Search */}
      <div className="hidden md:flex items-center gap-2 bg-surface-50 border border-surface-200 rounded-xl px-3 py-2 w-52 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100 transition-all">
        <Search size={14} className="text-surface-300 shrink-0" />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent text-sm outline-none w-full placeholder:text-surface-300"
        />
      </div>

      {/* Bell */}
      <button className="relative p-2.5 rounded-xl hover:bg-surface-100 text-surface-300 hover:text-slate-700 transition-colors">
        <Bell size={18} />
        <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-brand-500 rounded-full" />
      </button>

      {/* User */}
      <div className="flex items-center gap-2.5">
        <Avatar user={user} size="md" />
        <div className="hidden sm:block min-w-0">
          <p className="text-sm font-semibold text-slate-800 leading-tight truncate max-w-[100px]">
            {name.split(' ')[0]}
          </p>
          <p className="text-xs text-surface-300 leading-tight">Admin</p>
        </div>
      </div>

    </header>
  )
}
