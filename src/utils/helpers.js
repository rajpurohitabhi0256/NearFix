import { clsx } from 'clsx'

/** Merge class names conditionally */
export const cn = (...inputs) => clsx(inputs)

/** Format a number as currency */
export const formatCurrency = (n, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)

/** Format a large number with K/M suffix */
export const formatNumber = (n) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

/** Get initials from a display name */
export const getInitials = (name = '') =>
  name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/** Return a deterministic color class from a string (for avatars) */
const AVATAR_COLORS = [
  'bg-violet-500', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500',
  'bg-rose-500',   'bg-cyan-500', 'bg-fuchsia-500', 'bg-teal-500',
]
export const getAvatarColor = (str = '') => {
  const idx = [...str].reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length
  return AVATAR_COLORS[idx]
}

/** Truncate a string */
export const truncate = (str, max = 30) =>
  str.length > max ? str.slice(0, max) + '…' : str

/** Convert Firestore timestamp to JS Date */
export const tsToDate = (ts) =>
  ts?.toDate ? ts.toDate() : ts ? new Date(ts) : new Date()

/** Relative time string */
export const relativeTime = (ts) => {
  const d = tsToDate(ts)
  const now = Date.now()
  const diff = Math.floor((now - d.getTime()) / 1000)
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}
