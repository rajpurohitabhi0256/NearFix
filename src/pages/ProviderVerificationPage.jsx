import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { ShieldCheck, Clock, CheckCircle2, XCircle, Users, Database } from 'lucide-react'
import {
  approveProvider, rejectProvider, fetchAllProviders,
} from '../store/slices/providerSlice'
import { useProvidersSync } from '../hooks/useProviders'
import { useToast }         from '../hooks/useToast'
import { seedProviders }    from '../services/firebase'
import ProviderTable        from '../components/providers/ProviderTable'
import RejectModal          from '../components/providers/RejectModal'
import { cn }               from '../utils/helpers'

const TABS = [
  { id: 'pending', label: 'Pending Review', icon: Clock  },
  { id: 'all',     label: 'All Providers',  icon: Users  },
]

export default function ProviderVerificationPage() {
  const dispatch = useDispatch()
  const toast    = useToast()

  const pending  = useSelector((s) => s.providers?.pending  || [])
  const allList  = useSelector((s) => s.providers?.allList  || [])
  const loading  = useSelector((s) => s.providers?.loading  || false)
  const actionId = useSelector((s) => s.providers?.actionId || null)

  useProvidersSync()

  const [activeTab,     setActiveTab]     = useState('pending')
  const [rejectTarget,  setRejectTarget]  = useState(null)
  const [rejectLoading, setRejectLoading] = useState(false)
  const [seeding,       setSeeding]       = useState(false)

  useEffect(() => {
    if (activeTab === 'all') dispatch(fetchAllProviders())
  }, [activeTab, dispatch])

  const approved = allList.filter((p) => p.status === 'active').length
  const rejected = allList.filter((p) => p.status === 'rejected').length

  const handleApprove = async (provider) => {
    try {
      await dispatch(approveProvider(provider.id)).unwrap()
      toast(`${provider.name} approved successfully!`, 'success')
    } catch {
      toast('Failed to approve provider.', 'error')
    }
  }

  const handleRejectConfirm = async (reason) => {
    if (!rejectTarget) return
    setRejectLoading(true)
    try {
      await dispatch(rejectProvider({ id: rejectTarget.id, reason })).unwrap()
      toast(`${rejectTarget.name} rejected successfully.`, 'info')
      setRejectTarget(null)
    } catch {
      toast('Failed to reject provider.', 'error')
    } finally { setRejectLoading(false) }
  }

  const handleSeed = async () => {
    setSeeding(true)
    try {
      await seedProviders()
      toast('Demo providers added successfully!', 'success')
    } catch {
      toast('Failed to add demo data.', 'error')
    } finally { setSeeding(false) }
  }

  const tableData = activeTab === 'pending' ? pending : allList

  return (
    <div className="space-y-6 max-w-screen-xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
            <ShieldCheck size={20} className="text-brand-600" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-800">Provider Verification</h2>
            <p className="text-sm text-surface-300 mt-0.5">
              Review and approve or reject service providers
            </p>
          </div>
        </div>
        <button onClick={handleSeed} disabled={seeding} className="btn-secondary self-start text-xs">
          {seeding
            ? <span className="w-4 h-4 border-2 border-surface-200 border-t-brand-600 rounded-full animate-spin" />
            : <Database size={14} />}
          Add Demo Data
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
        {[
          { icon: Clock,         bg: 'bg-amber-50',   color: 'text-amber-500',   label: 'Pending',  value: pending.length,          highlight: pending.length > 0 },
          { icon: CheckCircle2,  bg: 'bg-emerald-50', color: 'text-emerald-500', label: 'Approved', value: approved                  },
          { icon: XCircle,       bg: 'bg-red-50',     color: 'text-red-500',     label: 'Rejected', value: rejected                  },
          { icon: Users,         bg: 'bg-brand-50',   color: 'text-brand-600',   label: 'Total',    value: allList.length || pending.length },
        ].map(({ icon: Icon, bg, color, label, value, highlight }) => (
          <div key={label} className={cn('card p-5 flex items-center gap-4', highlight && 'border-amber-200 bg-amber-50/30')}>
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', bg)}>
              <Icon size={18} className={color} />
            </div>
            <div>
              <p className={cn('text-2xl font-extrabold', highlight ? 'text-amber-600' : 'text-slate-800')}>{value}</p>
              <p className="text-xs text-surface-300 font-medium mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Alert banner */}
      {pending.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-2xl animate-fade-in">
          <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse-soft shrink-0" />
          <p className="text-sm text-amber-800">
            <strong>{pending.length} provider{pending.length > 1 ? 's' : ''}</strong> waiting for your review.
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-surface-100 p-1 rounded-xl w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150',
              activeTab === id
                ? 'bg-white text-slate-800 shadow-card'
                : 'text-slate-400 hover:text-slate-600'
            )}
          >
            <Icon size={15} />
            {label}
            {id === 'pending' && pending.length > 0 && (
              <span className="min-w-[20px] h-5 px-1 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {pending.length > 9 ? '9+' : pending.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading && activeTab === 'all' ? (
        <div className="card p-12 flex items-center justify-center">
          <span className="w-8 h-8 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        </div>
      ) : (
        <ProviderTable
          providers={tableData}
          actionId={actionId}
          onApprove={handleApprove}
          onReject={(p) => setRejectTarget(p)}
        />
      )}

      {/* Reject Modal */}
      <RejectModal
        open={!!rejectTarget}
        provider={rejectTarget}
        onConfirm={handleRejectConfirm}
        onCancel={() => setRejectTarget(null)}
        loading={rejectLoading}
      />
    </div>
  )
}
