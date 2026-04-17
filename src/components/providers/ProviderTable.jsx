// src/components/providers/ProviderTable.jsx
import { useState } from 'react'
import { Search, MapPin, Briefcase, Calendar, CheckCircle2, XCircle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn, getInitials, getAvatarColor } from '../../utils/helpers'

const PAGE_SIZE = 8

/** Small avatar using provider name initials */
function ProviderAvatar({ name }) {
  return (
    <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0', getAvatarColor(name))}>
      {getInitials(name)}
    </div>
  )
}

/** Format date string 'YYYY-MM-DD' → 'Mar 10, 2026' */
function fmtDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * Props:
 *   providers  — array of pending provider objects
 *   actionId   — id of provider currently being actioned (shows spinner)
 *   onApprove  — (provider) => void
 *   onReject   — (provider) => void
 */
export default function ProviderTable({ providers = [], actionId, onApprove, onReject }) {
  const [search, setSearch]     = useState('')
  const [typeFilter, setType]   = useState('all')
  const [page, setPage]         = useState(1)

  // ── Derive service type options from data ─────────────────────────────────
  const serviceTypes = ['all', ...Array.from(new Set(providers.map((p) => p.serviceType).filter(Boolean)))]

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = providers.filter((p) => {
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      p.name?.toLowerCase().includes(q)        ||
      p.location?.toLowerCase().includes(q)     ||
      p.serviceType?.toLowerCase().includes(q)  ||
      p.email?.toLowerCase().includes(q)
    const matchType = typeFilter === 'all' || p.serviceType === typeFilter
    return matchSearch && matchType
  })

  // Reset page on filter change
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const pageData   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div className="card">

      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-5 border-b border-surface-100">

        {/* Search */}
        <div className="flex items-center gap-2 bg-surface-50 border border-surface-200 rounded-xl px-3 py-2.5 w-full sm:w-72 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100 transition-all">
          <Search size={15} className="text-surface-300 shrink-0" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, location, service…"
            className="bg-transparent text-sm outline-none w-full placeholder:text-surface-300"
          />
        </div>

        {/* Service type filter */}
        <select
          value={typeFilter}
          onChange={(e) => { setType(e.target.value); setPage(1) }}
          className="ml-auto text-sm border border-surface-200 rounded-xl px-3 py-2.5 bg-white outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all"
        >
          {serviceTypes.map((t) => (
            <option key={t} value={t}>{t === 'all' ? 'All Services' : t}</option>
          ))}
        </select>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-100 text-left">
              {['Provider', 'Service Type', 'Reg. Date', 'Location', 'Contact', 'Actions'].map((h) => (
                <th key={h} className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-surface-300 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-20 text-surface-300">
                  {providers.length === 0
                    ? 'No pending providers right now. 🎉 All caught up!'
                    : 'No results match your search.'}
                </td>
              </tr>
            ) : (
              pageData.map((provider, i) => {
                const isActioning = actionId === provider.id
                return (
                  <tr
                    key={provider.id}
                    className="table-row animate-slide-up"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    {/* Provider name + email */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <ProviderAvatar name={provider.name} />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 whitespace-nowrap">{provider.name}</p>
                          <p className="text-xs text-surface-300 truncate max-w-[180px]">{provider.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Service type */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Briefcase size={13} className="text-brand-400 shrink-0" />
                        <span className="text-slate-600 whitespace-nowrap">{provider.serviceType || '—'}</span>
                      </div>
                    </td>

                    {/* Registration date */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-amber-400 shrink-0" />
                        <span className="text-slate-600 whitespace-nowrap">{fmtDate(provider.registrationDate)}</span>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-rose-400 shrink-0" />
                        <span className="text-slate-600 whitespace-nowrap">{provider.location || '—'}</span>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-5 py-4 text-slate-500 text-xs whitespace-nowrap">
                      {provider.phone || '—'}
                    </td>

                    {/* Approve / Reject buttons */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {isActioning ? (
                          <Loader2 size={18} className="animate-spin text-brand-400" />
                        ) : (
                          <>
                            <button
                              onClick={() => onApprove(provider)}
                              title="Approve provider"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 active:scale-95 transition-all duration-150"
                            >
                              <CheckCircle2 size={14} />
                              Approve
                            </button>
                            <button
                              onClick={() => onReject(provider)}
                              title="Reject provider"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 active:scale-95 transition-all duration-150"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-4 border-t border-surface-100">
        <p className="text-xs text-surface-300">
          {filtered.length === 0
            ? '0 results'
            : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="p-2 rounded-lg hover:bg-surface-100 text-surface-300 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={cn(
                'w-8 h-8 rounded-lg text-xs font-semibold transition-colors',
                p === safePage ? 'bg-brand-600 text-white' : 'hover:bg-surface-100 text-slate-500'
              )}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="p-2 rounded-lg hover:bg-surface-100 text-surface-300 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
