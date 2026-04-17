import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '../../utils/helpers'

/**
 * Props:
 *  title, value, subtitle, icon (Lucide component), iconBg, change (number), changeLabel
 */
export default function StatCard({ title, value, subtitle, icon: Icon, iconBg = 'bg-brand-50', iconColor = 'text-brand-600', change, changeLabel, delay = 0 }) {
  const positive = change >= 0

  return (
    <div
      className="stat-card animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', iconBg)}>
          <Icon size={20} className={iconColor} />
        </div>

        {change !== undefined && (
          <span className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full',
            positive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
          )}>
            {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {positive ? '+' : ''}{change}%
          </span>
        )}
      </div>

      <div>
        <p className="text-2xl font-extrabold text-slate-800 tracking-tight">{value}</p>
        <p className="text-sm font-medium text-slate-500 mt-0.5">{title}</p>
        {subtitle && <p className="text-xs text-surface-300 mt-0.5">{subtitle}</p>}
        {changeLabel && <p className="text-xs text-surface-300 mt-1">{changeLabel}</p>}
      </div>
    </div>
  )
}
