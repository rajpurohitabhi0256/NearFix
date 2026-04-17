// src/pages/BookingsPage.jsx
import { useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CalendarCheck, Clock, CheckCircle2, XCircle,
  Search, ChevronDown, Phone, MapPin, Wrench,
  User, Calendar, Timer, MessageSquare, X
} from 'lucide-react'
import { acceptBooking, rejectBooking } from '../store/slices/bookingSlice'
import { useBookingsSync } from '../hooks/useBookings'
import { useToast }        from '../hooks/useToast'
import { cn }              from '../utils/helpers'

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS = {
  pending:  { label: 'Pending',  color: 'bg-amber-100 text-amber-700',   dot: 'bg-amber-500'  },
  accepted: { label: 'Accepted', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700',       dot: 'bg-red-500'    },
}

const SERVICE_LABELS = {
  electrician: 'Electrician',
  plumber:     'Plumber',
  'ac-repair': 'AC Repair',
  cleaning:    'Home Cleaning',
  painting:    'Painting',
  carpenter:   'Carpenter',
  other:       'Other',
}

const TIME_LABELS = {
  '08:00': '8:00 AM – 10:00 AM',
  '10:00': '10:00 AM – 12:00 PM',
  '12:00': '12:00 PM – 2:00 PM',
  '14:00': '2:00 PM – 4:00 PM',
  '16:00': '4:00 PM – 6:00 PM',
  '18:00': '6:00 PM – 8:00 PM',
}

// ── Reject reason modal ────────────────────────────────────────────────────────
function RejectReasonModal({ booking, onConfirm, onCancel, loading }) {
  const [reason, setReason] = useState('')
  if (!booking) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-surface-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
              <XCircle size={18} className="text-red-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Reject Booking</h3>
              <p className="text-xs text-surface-300">{booking.name}</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-300">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Reason for rejection <span className="text-surface-300 font-normal">(optional)</span>
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Slot not available, area not serviceable…"
            className="w-full border border-surface-200 rounded-xl px-4 py-3 text-sm text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-red-300"
          />
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => onConfirm(reason)}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
          >
            {loading
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <XCircle size={15} />
            }
            Confirm Reject
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Booking detail modal ───────────────────────────────────────────────────────
function BookingDetailModal({ booking, onClose, onAccept, onReject, actionId }) {
  if (!booking) return null
  const s   = STATUS[booking.status] || STATUS.pending
  const isBusy = actionId === booking.id

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-surface-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-50 rounded-xl flex items-center justify-center">
              <CalendarCheck size={18} className="text-brand-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Booking Details</h3>
              <p className="text-xs text-surface-300">#{booking.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5', s.color)}>
              <span className={cn('w-1.5 h-1.5 rounded-full', s.dot)} />
              {s.label}
            </span>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-300 ml-1">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <InfoRow icon={User}         label="Customer"     value={booking.name} />
            <InfoRow icon={Phone}        label="Phone"        value={booking.phone} />
            <InfoRow icon={Wrench}       label="Service"      value={SERVICE_LABELS[booking.service] || booking.service} />
            <InfoRow icon={Calendar}     label="Date"         value={booking.date} />
            <InfoRow icon={Timer}        label="Time Slot"    value={TIME_LABELS[booking.time] || booking.time} />
            <InfoRow icon={MapPin}       label="Address"      value={booking.address} full />
          </div>
          {booking.message && (
            <div className="bg-surface-50 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2 mb-1">
                <MessageSquare size={13} className="text-surface-300" />
                <span className="text-xs font-semibold text-surface-300 uppercase tracking-wide">Note</span>
              </div>
              <p className="text-sm text-slate-600">{booking.message}</p>
            </div>
          )}
          <div className="bg-surface-50 rounded-xl px-4 py-3">
            <p className="text-xs text-surface-300 mb-0.5">User Email</p>
            <p className="text-sm font-medium text-slate-700">{booking.userEmail || '—'}</p>
          </div>
        </div>

        {/* Footer actions — only for pending */}
        {booking.status === 'pending' && (
          <div className="flex gap-3 px-6 pb-6">
            <button
              onClick={() => onReject(booking)}
              disabled={isBusy}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
            >
              <XCircle size={15} /> Reject
            </button>
            <button
              onClick={() => onAccept(booking)}
              disabled={isBusy}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
            >
              {isBusy
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <CheckCircle2 size={15} />
              }
              Accept
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value, full }) {
  return (
    <div className={cn(full && 'col-span-2')}>
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon size={12} className="text-surface-300" />
        <span className="text-xs text-surface-300 font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-sm font-semibold text-slate-700 truncate">{value || '—'}</p>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'all',      label: 'All'      },
  { id: 'pending',  label: 'Pending'  },
  { id: 'accepted', label: 'Accepted' },
  { id: 'rejected', label: 'Rejected' },
]

export default function BookingsPage() {
  const dispatch = useDispatch()
  const toast    = useToast()

  const bookings  = useSelector((s) => s.bookings.list)
  const actionId  = useSelector((s) => s.bookings.actionId)

  // sync real-time
  useBookingsSync()

  const [tab,           setTab]           = useState('all')
  const [search,        setSearch]        = useState('')
  const [detail,        setDetail]        = useState(null)  // booking to show in detail modal
  const [rejectTarget,  setRejectTarget]  = useState(null)  // booking to reject
  const [rejectLoading, setRejectLoading] = useState(false)

  // ── Filter + search ──
  const filtered = useMemo(() => {
    let list = tab === 'all' ? bookings : bookings.filter((b) => b.status === tab)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((b) =>
        b.name?.toLowerCase().includes(q) ||
        b.phone?.includes(q) ||
        b.service?.toLowerCase().includes(q) ||
        b.address?.toLowerCase().includes(q) ||
        b.userEmail?.toLowerCase().includes(q)
      )
    }
    return list
  }, [bookings, tab, search])

  // ── Counts ──
  const counts = useMemo(() => ({
    all:      bookings.length,
    pending:  bookings.filter((b) => b.status === 'pending').length,
    accepted: bookings.filter((b) => b.status === 'accepted').length,
    rejected: bookings.filter((b) => b.status === 'rejected').length,
  }), [bookings])

  // ── Accept ──
  const handleAccept = async (booking) => {
    try {
      await dispatch(acceptBooking(booking.id)).unwrap()
      toast(`Booking for ${booking.name} accepted!`, 'success')
      setDetail(null)
    } catch {
      toast('Failed to accept booking.', 'error')
    }
  }

  // ── Reject ──
  const handleRejectClick = (booking) => {
    setDetail(null)
    setRejectTarget(booking)
  }

  const handleRejectConfirm = async (reason) => {
    if (!rejectTarget) return
    setRejectLoading(true)
    try {
      await dispatch(rejectBooking({ id: rejectTarget.id, reason })).unwrap()
      toast(`Booking for ${rejectTarget.name} rejected.`, 'info')
      setRejectTarget(null)
    } catch {
      toast('Failed to reject booking.', 'error')
    } finally { setRejectLoading(false) }
  }

  return (
    <div className="space-y-6 max-w-screen-xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
            <CalendarCheck size={20} className="text-brand-600" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-800">Bookings</h2>
            <p className="text-sm text-surface-300 mt-0.5">Manage all customer service bookings in real-time</p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
        {[
          { icon: CalendarCheck, bg: 'bg-brand-50',   color: 'text-brand-600',   label: 'Total',    value: counts.all      },
          { icon: Clock,         bg: 'bg-amber-50',   color: 'text-amber-500',   label: 'Pending',  value: counts.pending,  highlight: counts.pending > 0 },
          { icon: CheckCircle2,  bg: 'bg-emerald-50', color: 'text-emerald-500', label: 'Accepted', value: counts.accepted  },
          { icon: XCircle,       bg: 'bg-red-50',     color: 'text-red-500',     label: 'Rejected', value: counts.rejected  },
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

      {/* Pending alert */}
      {counts.pending > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-2xl animate-fade-in">
          <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shrink-0" />
          <p className="text-sm text-amber-800">
            <strong>{counts.pending} booking{counts.pending > 1 ? 's' : ''}</strong> waiting for your response.
          </p>
        </div>
      )}

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-surface-100 p-1 rounded-xl w-fit">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150',
                tab === id ? 'bg-white text-slate-800 shadow-card' : 'text-slate-400 hover:text-slate-600'
              )}
            >
              {label}
              {counts[id] > 0 && (
                <span className={cn(
                  'min-w-[20px] h-5 px-1 text-[10px] font-bold rounded-full flex items-center justify-center',
                  id === 'pending' ? 'bg-amber-500 text-white' : 'bg-surface-200 text-slate-500'
                )}>
                  {counts[id] > 99 ? '99+' : counts[id]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-300" />
          <input
            type="text"
            placeholder="Search by name, phone, service…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 w-72"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden animate-slide-up">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 bg-surface-100 rounded-2xl flex items-center justify-center mb-4">
              <CalendarCheck size={24} className="text-surface-300" />
            </div>
            <p className="text-base font-bold text-slate-700 mb-1">No bookings found</p>
            <p className="text-sm text-surface-300">
              {search ? 'Try a different search term.' : 'Bookings from NEARFIX will appear here in real-time.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-100 bg-surface-50">
                  {['Customer', 'Service', 'Date & Time', 'Address', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-bold text-surface-300 uppercase tracking-wider px-5 py-4">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {filtered.map((booking) => {
                  const s = STATUS[booking.status] || STATUS.pending
                  const isBusy = actionId === booking.id
                  return (
                    <tr key={booking.id} className="hover:bg-surface-50 transition-colors group">
                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 font-bold text-xs flex items-center justify-center shrink-0">
                            {booking.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{booking.name}</p>
                            <p className="text-xs text-surface-300 truncate">{booking.phone}</p>
                          </div>
                        </div>
                      </td>

                      {/* Service */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 text-brand-700 text-xs font-semibold rounded-lg">
                          <Wrench size={11} />
                          {SERVICE_LABELS[booking.service] || booking.service}
                        </span>
                      </td>

                      {/* Date & Time */}
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-700">{booking.date}</p>
                        <p className="text-xs text-surface-300">{TIME_LABELS[booking.time] || booking.time}</p>
                      </td>

                      {/* Address */}
                      <td className="px-5 py-4 max-w-[180px]">
                        <p className="text-slate-600 truncate text-xs">{booking.address}</p>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 w-fit', s.color)}>
                          <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', s.dot)} />
                          {s.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {/* View detail */}
                          <button
                            onClick={() => setDetail(booking)}
                            className="px-3 py-1.5 text-xs font-semibold text-brand-600 border border-brand-200 rounded-lg hover:bg-brand-50 transition-colors"
                          >
                            View
                          </button>

                          {/* Accept / Reject — only for pending */}
                          {booking.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleAccept(booking)}
                                disabled={isBusy}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center gap-1"
                              >
                                {isBusy
                                  ? <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                                  : <CheckCircle2 size={12} />
                                }
                                Accept
                              </button>
                              <button
                                onClick={() => handleRejectClick(booking)}
                                disabled={isBusy}
                                className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center gap-1"
                              >
                                <XCircle size={12} /> Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <BookingDetailModal
        booking={detail}
        onClose={() => setDetail(null)}
        onAccept={handleAccept}
        onReject={handleRejectClick}
        actionId={actionId}
      />

      {/* Reject Reason Modal */}
      <RejectReasonModal
        booking={rejectTarget}
        onConfirm={handleRejectConfirm}
        onCancel={() => setRejectTarget(null)}
        loading={rejectLoading}
      />
    </div>
  )
}
