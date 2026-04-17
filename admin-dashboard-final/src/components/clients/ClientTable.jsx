import { useState, useMemo } from 'react'
import { Search, Filter, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn, getInitials, getAvatarColor, relativeTime } from '../../utils/helpers'

const STATUS_BADGE = {
  active:   'badge badge-green',
  inactive: 'badge badge-gray',
  lead:     'badge badge-blue',
}

const PAGE_SIZE = 8

function ClientAvatar({ name }) {
  return (
    <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0', getAvatarColor(name))}>
      {getInitials(name)}
    </div>
  )
}

export default function ClientTable({ clients = [], onEdit, onDelete }) {
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('all')
  const [page,    setPage]    = useState(1)

  const filtered = useMemo(() => {
    let list = clients
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((c) =>
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q)
      )
    }
    if (status !== 'all') list = list.filter((c) => c.status === status)
    return list
  }, [clients, search, status])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageData   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Reset to page 1 when filters change
  useMemo(() => setPage(1), [search, status])

  return (
    <div className="card animate-slide-up">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-5 border-b border-surface-100">
        <div className="flex items-center gap-2 bg-surface-50 border border-surface-200 rounded-xl px-3 py-2.5 w-full sm:w-64 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100 transition-all">
          <Search size={15} className="text-surface-300 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients…"
            className="bg-transparent text-sm outline-none w-full placeholder:text-surface-300"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Filter size={15} className="text-surface-300" />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="text-sm border border-surface-200 rounded-xl px-3 py-2.5 bg-white outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="lead">Lead</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-surface-100">
              {['Client', 'Company', 'Email', 'Status', 'Tags', 'Added', ''].map((h) => (
                <th key={h} className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-surface-300 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16 text-surface-300 text-sm">
                  {clients.length === 0 ? 'No clients yet. Add your first one!' : 'No results match your search.'}
                </td>
              </tr>
            ) : (
              pageData.map((client, i) => (
                <tr
                  key={client.id}
                  className="table-row animate-slide-up"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  {/* Name */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <ClientAvatar name={client.name} />
                      <span className="font-semibold text-slate-800 whitespace-nowrap">{client.name}</span>
                    </div>
                  </td>

                  {/* Company */}
                  <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                    {client.company || '—'}
                  </td>

                  {/* Email */}
                  <td className="px-5 py-3.5">
                    <a href={`mailto:${client.email}`} className="text-brand-600 hover:underline whitespace-nowrap">
                      {client.email}
                    </a>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3.5">
                    <span className={STATUS_BADGE[client.status] || 'badge badge-gray'}>
                      {client.status}
                    </span>
                  </td>

                  {/* Tags */}
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {(client.tags || []).slice(0, 2).map((tag) => (
                        <span key={tag} className="badge badge-blue">{tag}</span>
                      ))}
                      {(client.tags || []).length > 2 && (
                        <span className="badge badge-gray">+{client.tags.length - 2}</span>
                      )}
                    </div>
                  </td>

                  {/* Added */}
                  <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap text-xs">
                    {client.createdAt ? relativeTime(client.createdAt) : '—'}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEdit(client)}
                        className="p-2 rounded-lg hover:bg-brand-50 text-surface-300 hover:text-brand-600 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => onDelete(client)}
                        className="p-2 rounded-lg hover:bg-red-50 text-surface-300 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-4 border-t border-surface-100">
        <p className="text-xs text-surface-300">
          Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} clients
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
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
                p === page ? 'bg-brand-600 text-white' : 'hover:bg-surface-100 text-slate-500'
              )}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg hover:bg-surface-100 text-surface-300 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
