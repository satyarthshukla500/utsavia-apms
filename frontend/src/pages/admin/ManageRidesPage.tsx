import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Input, Badge } from '../../components/ui'
import api from '../../lib/api'

interface Ride {
  ride_id: number
  ride_name: string
  min_height: number
  capacity: number
  status: string
  zone_id: number
  zone_name: string
  duration: number
}

const EMPTY_FORM = { ride_name: '', min_height: '', capacity: '', status: 'active', zone_id: '', duration: '' }

export default function ManageRidesPage() {
  const [rides, setRides] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchRides = () => api.get('/admin/rides').then(r => setRides(r.data.rides)).finally(() => setLoading(false))
  useEffect(() => { fetchRides() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = { ...form, min_height: Number(form.min_height), capacity: Number(form.capacity), zone_id: Number(form.zone_id), duration: Number(form.duration) }
      if (editId) await api.put(`/admin/rides/${editId}`, payload)
      else await api.post('/admin/rides', payload)
      setForm(EMPTY_FORM)
      setEditId(null)
      fetchRides()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (ride: Ride) => {
    setEditId(ride.ride_id)
    setForm({ ride_name: ride.ride_name, min_height: String(ride.min_height), capacity: String(ride.capacity), status: ride.status, zone_id: String(ride.zone_id), duration: String(ride.duration) })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this ride?')) return
    await api.delete(`/admin/rides/${id}`)
    fetchRides()
  }

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Manage Rides</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
            <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-5">{editId ? 'Edit Ride' : 'Add Ride'}</h2>
            {error && <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input label="Ride Name" value={form.ride_name} onChange={e => setForm(f => ({ ...f, ride_name: e.target.value }))} required />
              <Input label="Min Height (cm)" type="number" value={form.min_height} onChange={e => setForm(f => ({ ...f, min_height: e.target.value }))} />
              <Input label="Capacity" type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} required />
              <Input label="Duration (min)" type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} required />
              <Input label="Zone ID" type="number" value={form.zone_id} onChange={e => setForm(f => ({ ...f, zone_id: e.target.value }))} required />
              <div className="flex flex-col gap-1">
                <label className="font-nunito text-sm font-semibold text-gray-700">Status</label>
                <select className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cyan-300" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="flex gap-2 mt-2">
                <button type="submit" disabled={saving} className="flex-1 font-nunito font-bold text-sm bg-cyan-500 text-white px-4 py-2.5 rounded-lg hover:bg-cyan-600 transition-all disabled:opacity-50">
                  {saving ? 'Saving...' : editId ? 'Update' : 'Add Ride'}
                </button>
                {editId && <button type="button" onClick={() => { setEditId(null); setForm(EMPTY_FORM) }} className="font-nunito text-sm text-gray-500 border border-gray-200 px-4 py-2.5 rounded-lg hover:bg-gray-50">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          {loading ? <p className="font-nunito text-gray-500">Loading...</p> : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-cyan-50 border-b border-cyan-100">
                    {['Ride', 'Zone', 'Capacity', 'Duration', 'Status', 'Actions'].map(h => (
                      <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rides.map(ride => (
                    <tr key={ride.ride_id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="font-nunito text-sm font-semibold text-gray-800 px-4 py-3">{ride.ride_name}</td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{ride.zone_name}</td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{ride.capacity}</td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{ride.duration}m</td>
                      <td className="px-4 py-3"><Badge variant={ride.status as 'active' | 'maintenance' | 'closed'}>{ride.status}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(ride)} className="font-nunito text-xs text-cyan-600 hover:underline">Edit</button>
                          <button onClick={() => handleDelete(ride.ride_id)} className="font-nunito text-xs text-red-500 hover:underline">Delete</button>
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
