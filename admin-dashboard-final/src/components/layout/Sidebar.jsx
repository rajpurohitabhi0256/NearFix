import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  LayoutDashboard, Users, Settings, User,
  LogOut, ChevronLeft, Zap, ShieldCheck, CalendarCheck,
} from 'lucide-react'
import { logout } from '../../store/slices/authSlice'
import { toggleSidebar, setMobileSidebar } from '../../store/slices/uiSlice'
import { cn, getInitials, getAvatarColor } from '../../utils/helpers'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard'             },
  { to: '/bookings',  icon: CalendarCheck,   label: 'Bookings',  badge: 'bookingsPending' },
  { to: '/clients',   icon: Users,           label: 'Clients'               },
  { to: '/providers', icon: ShieldCheck,     label: 'Provider Verification', badge: 'providersPending' },
  { to: '/profile',   icon: User,            label: 'Profile'               },
  { to: '/settings',  icon: Settings,        label: 'Settings'              },
]

export default function Sidebar() {
  const dispatch       = useDispatch()
  const navigate       = useNavigate()
  const sidebarOpen    = useSelector((s) => s.ui.sidebarOpen)
  const mobileSidebar  = useSelector((s) => s.ui.mobileSidebar)
  const user           = useSelector((s) => s.auth.user)
  const providersPending = useSelector((s) => s.providers?.pending?.length || 0)
  const bookingsPending  = useSelector((s) =>
    (s.bookings?.list || []).filter((b) => b.status === 'pending').length
  )

  const badgeCounts = { providersPending, bookingsPending }

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  return (
    <>
      {/* Desktop */}
      <aside className={cn(
        'hidden lg:flex flex-col h-full bg-white border-r border-surface-100 shadow-sidebar',
        'transition-all duration-300 ease-in-out z-10 shrink-0',
        sidebarOpen ? 'w-64' : 'w-[72px]'
      )}>
        <SidebarContent
          open={sidebarOpen}
          user={user}
          badgeCounts={badgeCounts}
          onLogout={handleLogout}
          onToggle={() => dispatch(toggleSidebar())}
        />
      </aside>

      {/* Mobile */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col w-64 bg-white border-r border-surface-100 shadow-2xl',
        'lg:hidden transition-transform duration-300',
        mobileSidebar ? 'translate-x-0' : '-translate-x-full'
      )}>
        <SidebarContent
          open={true}
          user={user}
          badgeCounts={badgeCounts}
          onLogout={handleLogout}
          onClose={() => dispatch(setMobileSidebar(false))}
        />
      </aside>
    </>
  )
}

function SidebarContent({ open, user, badgeCounts, onLogout, onToggle, onClose }) {
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Admin'

  return (
    <div className="flex flex-col h-full">

      {/* Logo */}
      <div className={cn(
        'flex items-center h-[68px] px-4 border-b border-surface-100 shrink-0',
        open ? 'justify-between' : 'justify-center'
      )}>
        {open && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-glow">
              <Zap size={16} className="text-white" fill="white" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-slate-800">
              Nearfix <span className="text-brand-600">Admin</span>
            </span>
          </div>
        )}
        {!open && (
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-glow">
            <Zap size={16} className="text-white" fill="white" />
          </div>
        )}
        {onToggle && (
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-300 hover:text-slate-600 transition-colors"
          >
            <ChevronLeft size={16} className={cn('transition-transform duration-300', !open && 'rotate-180')} />
          </button>
        )}
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-300">
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {open && (
          <p className="text-[10px] font-bold uppercase tracking-widest text-surface-300 px-3 mb-3">
            Navigation
          </p>
        )}
        {NAV_ITEMS.map(({ to, icon: Icon, label, badge }) => {
          const count    = badge ? (badgeCounts[badge] || 0) : 0
          const hasBadge = count > 0
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn('nav-link relative', isActive && 'active', !open && 'justify-center px-0')
              }
              title={!open ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {open && <span className="flex-1">{label}</span>}
              {open && hasBadge && (
                <span className="ml-auto min-w-[20px] h-5 px-1 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
              {!open && hasBadge && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full" />
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* User + logout */}
      <div className="px-3 py-4 border-t border-surface-100 space-y-1 shrink-0">
        {open && user && (
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1 rounded-xl bg-surface-50">
            <Avatar user={user} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{displayName}</p>
              <p className="text-xs text-surface-300 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          className={cn(
            'nav-link w-full text-red-400 hover:text-red-600 hover:bg-red-50',
            !open && 'justify-center px-0'
          )}
        >
          <LogOut size={18} className="shrink-0" />
          {open && <span>Logout</span>}
        </button>
      </div>

    </div>
  )
}

export function Avatar({ user, size = 'md' }) {
  const sz   = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm'
  const name = user?.displayName || user?.email || ''
  if (user?.photoURL) {
    return <img src={user.photoURL} alt={name} className={cn(sz, 'rounded-full object-cover shrink-0')} />
  }
  return (
    <div className={cn(sz, getAvatarColor(name), 'rounded-full flex items-center justify-center text-white font-bold shrink-0')}>
      {getInitials(name)}
    </div>
  )
}
