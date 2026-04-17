import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { UserPlus, Users } from 'lucide-react'
import { createClient, editClient, removeClient, fetchClients } from '../store/slices/clientSlice'
import { useToast }   from '../hooks/useToast'
import ClientTable    from '../components/clients/ClientTable'
import ClientForm     from '../components/clients/ClientForm'
import Modal          from '../components/ui/Modal'

export default function ClientsPage() {
  const dispatch = useDispatch()
  const toast    = useToast()
  const uid      = useSelector((s) => s.auth.user?.uid)
  const clients  = useSelector((s) => s.clients.list)

  // Fetch on mount (one-time, no real-time for safety)
  useEffect(() => {
    if (uid) dispatch(fetchClients(uid))
  }, [uid, dispatch])

  const [modal,   setModal]   = useState(null)
  const [current, setCurrent] = useState(null)
  const [saving,  setSaving]  = useState(false)

  const handleAdd = async (data) => {
    setSaving(true)
    try {
      await dispatch(createClient({ uid, data })).unwrap()
      toast('Client added successfully!', 'success')
      setModal(null)
    } catch {
      toast('Failed to add client.', 'error')
    } finally { setSaving(false) }
  }

  const handleEdit = async (data) => {
    setSaving(true)
    try {
      await dispatch(editClient({ id: current.id, data })).unwrap()
      toast('Client updated successfully!', 'success')
      setModal(null)
    } catch {
      toast('Failed to update client.', 'error')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await dispatch(removeClient(current.id)).unwrap()
      toast('Client deleted successfully.', 'info')
      setModal(null)
    } catch {
      toast('Failed to delete client.', 'error')
    } finally { setSaving(false) }
  }

  const openEdit = (c) => { setCurrent(c); setModal('edit')   }
  const openDel  = (c) => { setCurrent(c); setModal('delete') }
  const close    = () => { setModal(null); setCurrent(null)   }

  const active = clients.filter((c) => c.status === 'active').length
  const leads  = clients.filter((c) => c.status === 'lead').length

  return (
    <div className="space-y-6 max-w-screen-xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Clients</h2>
          <p className="text-sm text-surface-300 mt-0.5">Manage your client relationships</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary self-start">
          <UserPlus size={16} />
          Add Client
        </button>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-3 gap-4 animate-slide-up">
        {[
          { label: 'Total',    value: clients.length, color: 'text-slate-800'   },
          { label: 'Active',   value: active,         color: 'text-emerald-600' },
          { label: 'Leads',    value: leads,          color: 'text-brand-600'   },
        ].map(({ label, value, color }) => (
          <div key={label} className="card px-4 py-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-50 rounded-xl flex items-center justify-center border border-surface-100">
              <Users size={16} className="text-surface-300" />
            </div>
            <div>
              <p className={`text-xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-surface-300 font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <ClientTable clients={clients} onEdit={openEdit} onDelete={openDel} />

      {/* Add Modal */}
      <Modal open={modal === 'add'} onClose={close} title="Add New Client">
        <ClientForm onSubmit={handleAdd} onCancel={close} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={modal === 'edit'} onClose={close} title="Edit Client">
        <ClientForm defaultValues={current} onSubmit={handleEdit} onCancel={close} loading={saving} />
      </Modal>

      {/* Delete Modal */}
      <Modal open={modal === 'delete'} onClose={close} title="Delete Client" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete <strong>{current?.name}</strong>? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={close} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} disabled={saving} className="btn-danger">
              {saving
                ? <span className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
                : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
