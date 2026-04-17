import { useState, useEffect } from 'react'

const INITIAL = {
  name:    '',
  email:   '',
  company: '',
  phone:   '',
  status:  'active',
  tags:    '',
}

/**
 * Props: defaultValues (for edit mode), onSubmit(data), onCancel, loading
 */
export default function ClientForm({ defaultValues, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(INITIAL)

  useEffect(() => {
    if (defaultValues) setForm({ ...INITIAL, ...defaultValues, tags: (defaultValues.tags || []).join(', ') })
    else               setForm(INITIAL)
  }, [defaultValues])

  const handle = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const data = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    }
    onSubmit(data)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name *</label>
          <input className="input" required value={form.name} onChange={handle('name')} placeholder="Jane Smith" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email *</label>
          <input className="input" required type="email" value={form.email} onChange={handle('email')} placeholder="jane@company.com" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Company</label>
          <input className="input" value={form.company} onChange={handle('company')} placeholder="Acme Corp" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone</label>
          <input className="input" value={form.phone} onChange={handle('phone')} placeholder="+1 555 000 0000" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
          <select className="input" value={form.status} onChange={handle('status')}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="lead">Lead</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tags (comma-separated)</label>
          <input className="input" value={form.tags} onChange={handle('tags')} placeholder="design, saas, enterprise" />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary min-w-[100px] justify-center">
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            defaultValues ? 'Save Changes' : 'Add Client'
          )}
        </button>
      </div>
    </form>
  )
}
