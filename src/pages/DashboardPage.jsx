import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { CalendarCheck, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { fetchStats }   from '../store/slices/statsSlice'
import StatCard         from '../components/dashboard/StatCard'
import RevenueChart     from '../components/dashboard/RevenueChart'
import TrafficChart     from '../components/dashboard/TrafficChart'
import RecentActivity   from '../components/dashboard/RecentActivity'
import { useBookingsSync } from '../hooks/useBookings'

export default function DashboardPage() {
  const dispatch = useDispatch()
  const uid      = useSelector((s) => s.auth.user?.uid)
  const { data } = useSelector((s) => s.stats)
  const bookings = useSelector((s) => s.bookings.list)

  // Real-time bookings sync
  useBookingsSync()

  useEffect(() => {
    if (uid) dispatch(fetchStats(uid))
  }, [uid, dispatch])

  const pending  = bookings.filter((b) => b.status === 'pending').length
  const accepted = bookings.filter((b) => b.status === 'accepted').length
  const rejected = bookings.filter((b) => b.status === 'rejected').length
  const total    = bookings.length

  return (
    <div className="space-y-6 max-w-screen-xl mx-auto">

      {/* Greeting */}
      <div className="animate-fade-in">
        <h2 className="text-xl font-extrabold text-slate-800">Good {timeOfDay()} 👋</h2>
        <p className="text-sm text-surface-300 mt-0.5">
          Here's a live overview of your NEARFIX bookings.
        </p>
      </div>

      {/* KPI Cards — real booking data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Bookings"
          value={total}
          icon={CalendarCheck}
          iconBg="bg-brand-50"
          iconColor="text-brand-600"
          subtitle="All time"
          delay={0}
        />
        <StatCard
          title="Pending"
          value={pending}
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-500"
          subtitle="Awaiting response"
          delay={60}
        />
        <StatCard
          title="Accepted"
          value={accepted}
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          subtitle="Confirmed bookings"
          delay={120}
        />
        <StatCard
          title="Rejected"
          value={rejected}
          icon={XCircle}
          iconBg="bg-rose-50"
          iconColor="text-rose-500"
          subtitle="Declined requests"
          delay={180}
        />
      </div>

      {/* Charts — only show if data exists */}
      {data?.revenueHistory?.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2">
            <RevenueChart data={data.revenueHistory} />
          </div>
          {data?.trafficSources?.length > 0 && (
            <TrafficChart data={data.trafficSources} />
          )}
        </div>
      )}

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2">
          <RecentBookings bookings={bookings.slice(0, 5)} />
        </div>
        <BookingBreakdown bookings={bookings} />
      </div>
    </div>
  )
}

function timeOfDay() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}

const SERVICE_LABELS = {
  electrician: 'Electrician', plumber: 'Plumber', 'ac-repair': 'AC Repair',
  cleaning: 'Cleaning', painting: 'Painting', carpenter: 'Carpenter', other: 'Other',
}

const STATUS_STYLES = {
  pending:  'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
}

function RecentBookings({ bookings }) {
  return (
    <div className="card p-5 animate-slide-up">
      <h3 className="text-base font-bold text-slate-800 mb-1">Recent Bookings</h3>
      <p className="text-xs text-surface-300 mb-5">Latest customer requests from NEARFIX</p>
      {bookings.length === 0 ? (
        <p className="text-sm text-surface-300 text-center py-8">No bookings yet. They'll appear here in real-time.</p>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-50 transition-colors">
              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 font-bold text-xs flex items-center justify-center shrink-0">
                {b.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{b.name}</p>
                <p className="text-xs text-surface-300">{SERVICE_LABELS[b.service] || b.service} · {b.date}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${STATUS_STYLES[b.status] || STATUS_STYLES.pending}`}>
                {b.status?.charAt(0).toUpperCase() + b.status?.slice(1) || 'Pending'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function BookingBreakdown({ bookings }) {
  const total    = bookings.length || 1
  const pending  = bookings.filter((b) => b.status === 'pending').length
  const accepted = bookings.filter((b) => b.status === 'accepted').length
  const rejected = bookings.filter((b) => b.status === 'rejected').length

  const bars = [
    { label: 'Pending',  count: pending,  color: 'bg-amber-500',   pct: Math.round((pending  / total) * 100) },
    { label: 'Accepted', count: accepted, color: 'bg-emerald-500', pct: Math.round((accepted / total) * 100) },
    { label: 'Rejected', count: rejected, color: 'bg-red-400',     pct: Math.round((rejected / total) * 100) },
  ]

  return (
    <div className="card p-5 animate-slide-up">
      <h3 className="text-base font-bold text-slate-800 mb-1">Booking Breakdown</h3>
      <p className="text-xs text-surface-300 mb-5">Status distribution across all bookings</p>
      <div className="space-y-4">
        {bars.map(({ label, count, color, pct }) => (
          <div key={label}>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-sm text-slate-600 font-medium">{label}</span>
              <span className="text-sm font-bold text-slate-800">{count}</span>
            </div>
            <div className="w-full h-2 bg-surface-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-surface-300 mt-1">{bookings.length === 0 ? 0 : pct}% of total</p>
          </div>
        ))}
      </div>
      {bookings.length === 0 && (
        <p className="text-xs text-surface-300 text-center mt-4">Bookings will appear here in real-time</p>
      )}
    </div>
  )
}
