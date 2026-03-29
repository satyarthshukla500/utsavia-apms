import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Input, Badge } from '../../components/ui'
import api from '../../lib/api'

interface Staff {
  staff_id: number
  name: string
  email: string
  designation: string
  shift_time: string
  zone_name: string
  zone_id: number
  phone_number: string
}

const EMPTY_FORM = { name: '', email: '', password: '', phone_number: '', designation: 'Ride Operator', shift_time: '', zone_id: '' }

export default function ManageStaffPage() {
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchStaff = () => api.get('/admin/staff').then(r => setStaff(r.data.staff)).finally(() => setLoading(false))
  useEffect(() => { fetchStaff() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = { ...form, zone_id: Number(form.zone_id) }
      if (editId) await api.put(`/admin/staff/${editId}`, payload)
      else await api.post('/admin/staff', payload)
      setForm(EMPTY_FORM)
      setEditId(null)
      fetchStaff()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (s: Staff) => {
    setEditId(s.staff_id)
    setForm({ name: s.name, email: s.email, password: '', phone_number: s.phone_number, designation: s.designation, shift_time: s.shift_time || '', zone_id: String(s.zone_id) })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this staff member?')) return
    await api.delete(`/admin/staff/${id}`)
    fetchStaff()
  }

  const desigVariant = (d: string) => d === 'Ride Operator' ? 'ride-operator' : 'security-staff'

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Manage Staff</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
            <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-5">{editId ? 'Edit Staff' : 'Add Staff'}</h2>
            {error && <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required={!editId} />
              <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required={!editId} />
              {!editId && <Input label="Password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />}
              <Input label="Phone Number" value={form.phone_number} onChange={e => setForm(f => ({ ...f, phone_number: e.target.value }))} />
              <div className="flex flex-col gap-1">
                <label className="font-nunito text-sm font-semibold text-gray-700">Designation</label>
                <select className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cyan-300" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))}>
                  <option value="Ride Operator">Ride Operator</option>
                  <option value="Security Staff">Security Staff</option>
                </select>
              </div>
              <Input label="Shift Time" placeholder="e.g. 09:00-17:00" value={form.shift_time} onChange={e => setForm(f => ({ ...f, shift_time: e.target.value }))} />
              <Input label="Zone ID" type="number" value={form.zone_id} onChange={e => setForm(f => ({ ...f, zone_id: e.target.value }))} required />
              <div className="flex gap-2 mt-2">
                <button type="submit" disabled={saving} className="flex-1 font-nunito font-bold text-sm bg-cyan-500 text-white px-4 py-2.5 rounded-lg hover:bg-cyan-600 transition-all disabled:opacity-50">
                  {saving ? 'Saving...' : editId ? 'Update' : 'Add Staff'}
                </button>
                {editId && <button type="button" onClick={() => { setEditId(null); setForm(EMPTY_FORM) }} className="font-nunito text-sm text-gray-500 border border-gray-200 px-4 py-2.5 rounded-lg hover:bg-gray-50">Cancel</button>}
              </div>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          {loading ? <p className="font-nunito text-gray-500">Loading...</p> : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-cyan-50 border-b border-cyan-100">
                    {['Name', 'Designation', 'Zone', 'Shift', 'Actions'].map(h => (
                      <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {staff.map(s => (
                    <tr key={s.staff_id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="font-nunito text-sm font-semibold text-gray-800 px-4 py-3">{s.name}</td>
                      <td className="px-4 py-3"><Badge variant={desigVariant(s.designation) as 'ride-operator' | 'security-staff'}>{s.designation}</Badge></td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{s.zone_name}</td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{s.shift_time || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(s)} className="font-nunito text-xs text-cyan-600 hover:underline">Edit</button>
                          <button onClick={() => handleDelete(s.staff_id)} className="font-nunito text-xs text-red-500 hover:underline">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
