import { useSelector } from 'react-redux'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { cn } from '../../utils/helpers'

const ICONS = {
  success: <CheckCircle2 size={18} className="text-emerald-500" />,
  error:   <XCircle     size={18} className="text-red-500"     />,
  info:    <Info        size={18} className="text-brand-500"   />,
}

export default function Toast() {
  const toast = useSelector((s) => s.ui.toast)
  if (!toast) return null

  return (
    <div className={cn(
      'fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3.5',
      'bg-white rounded-2xl shadow-card-hover border border-surface-100',
      'animate-slide-up min-w-[260px] max-w-sm'
    )}>
      {ICONS[toast.type] || ICONS.info}
      <p className="text-sm font-medium text-slate-700 flex-1">{toast.message}</p>
    </div>
  )
}
