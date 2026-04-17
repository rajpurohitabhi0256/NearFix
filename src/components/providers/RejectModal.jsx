// src/components/providers/RejectModal.jsx
import { useState } from 'react'
import { XCircle } from 'lucide-react'
import Modal from '../ui/Modal'

const PRESET_REASONS = [
  'Incomplete documentation submitted',
  'License / registration certificate invalid or expired',
  'Service type not supported in the listed location',
  'Duplicate registration detected',
  'Failed background verification',
  'Other (see note below)',
]

/**
 * Props:
 *   open      — boolean
 *   provider  — provider object being rejected
 *   onConfirm — (reason: string) => void
 *   onCancel  — () => void
 *   loading   — boolean
 */
export default function RejectModal({ open, provider, onConfirm, onCancel, loading }) {
  const [selected, setSelected] = useState('')
  const [custom,   setCustom]   = useState('')

  const reason = selected === 'Other (see note below)' ? custom : selected

  const handleConfirm = () => {
    if (!reason.trim()) return
    onConfirm(reason.trim())
    // reset for next open
    setSelected('')
    setCustom('')
  }

  const handleCancel = () => {
    setSelected('')
    setCustom('')
    onCancel()
  }

  return (
    <Modal open={open} onClose={handleCancel} title="Reject Provider" size="md">
      <div className="space-y-5">

        {/* Who are we rejecting */}
        {provider && (
          <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-100 rounded-xl">
            <XCircle size={18} className="text-red-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700">{provider.name}</p>
              <p className="text-xs text-red-400">{provider.serviceType} · {provider.location}</p>
            </div>
          </div>
        )}

        {/* Reason selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">
            Rejection Reason <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {PRESET_REASONS.map((r) => (
              <label
                key={r}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-all duration-150 ${
                  selected === r
                    ? 'border-red-300 bg-red-50'
                    : 'border-surface-200 hover:border-surface-300 hover:bg-surface-50'
                }`}
              >
                <input
                  type="radio"
                  name="reject_reason"
                  value={r}
                  checked={selected === r}
                  onChange={() => setSelected(r)}
                  className="accent-red-500"
                />
                <span className="text-sm text-slate-700">{r}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Custom reason textarea — shown when 'Other' is selected */}
        {selected === 'Other (see note below)' && (
          <div className="animate-slide-up">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Custom reason <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Describe the specific rejection reason…"
              className="input resize-none"
            />
          </div>
        )}

        {/* Note about notification */}
        <p className="text-xs text-surface-300 bg-surface-50 px-3 py-2 rounded-xl border border-surface-100">
          💬 The provider will be notified about this rejection. Status will be set to Rejected and they will no longer appear in pending reviews.
        </p>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-1">
          <button onClick={handleCancel} className="btn-secondary" disabled={loading}>
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!reason.trim() || loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? <span className="w-4 h-4 border-2 border-red-300 border-t-white rounded-full animate-spin" />
              : <XCircle size={15} />}
            Confirm Rejection
          </button>
        </div>
      </div>
    </Modal>
  )
}
