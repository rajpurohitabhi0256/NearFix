import { UserPlus, RefreshCw, DollarSign, CheckSquare, Activity } from 'lucide-react'
import { cn } from '../../utils/helpers'

const ICONS = {
  client_added:    { icon: UserPlus,    bg: 'bg-brand-50',    color: 'text-brand-600'   },
  project_update:  { icon: RefreshCw,   bg: 'bg-amber-50',    color: 'text-amber-600'   },
  invoice:         { icon: DollarSign,  bg: 'bg-emerald-50',  color: 'text-emerald-600' },
  task:            { icon: CheckSquare, bg: 'bg-sky-50',      color: 'text-sky-600'     },
}

function ActivityItem({ item, idx }) {
  const cfg = ICONS[item.type] || { icon: Activity, bg: 'bg-surface-100', color: 'text-surface-300' }
  const Icon = cfg.icon

  return (
    <div
      className="flex items-start gap-3 py-3 border-b border-surface-100 last:border-0 animate-slide-up"
      style={{ animationDelay: `${idx * 60}ms` }}
    >
      <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center shrink-0', cfg.bg)}>
        <Icon size={15} className={cfg.color} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-700 font-medium leading-snug">{item.message}</p>
        <p className="text-xs text-surface-300 mt-0.5">{item.time}</p>
      </div>
    </div>
  )
}

export default function RecentActivity({ activities = [] }) {
  return (
    <div className="card p-5 animate-slide-up anim-5">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-base font-bold text-slate-800">Recent Activity</h3>
        <button className="text-xs text-brand-600 font-semibold hover:text-brand-700 transition-colors">
          View all
        </button>
      </div>
      <p className="text-xs text-surface-300 mb-4">Latest events across your workspace</p>

      {activities.length === 0 ? (
        <p className="text-sm text-surface-300 py-8 text-center">No activity yet</p>
      ) : (
        <div>
          {activities.map((item, i) => (
            <ActivityItem key={item.id} item={item} idx={i} />
          ))}
        </div>
      )}
    </div>
  )
}
