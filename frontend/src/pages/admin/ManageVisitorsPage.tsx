import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../lib/api'

interface Visitor {
  visitor_id: number
  name: string
  email: string
  phone_number: string
  age: number | null
  address: string
  date_of_birth: string
}

export default function ManageVisitorsPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<Partial<Visitor>>({})
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)

  useEffect(() => {
    api.get('/admin/visitors').then(r => setVisitors(r.data.visitors)).finally(() => setLoading(false))
  }, [])

  const filtered = visitors.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async (id: number) => {
    setSaving(true)
    try {
      await api.put(`/admin/visitors/${id}`, editForm)
      setVisitors(vs => vs.map(v => v.visitor_id === id ? { ...v, ...editForm } : v))
      setEditId(null)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/visitors/${id}`)
    setVisitors(vs => vs.filter(v => v.visitor_id !== id))
    setConfirmDeleteId(null)
  }

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Manage Visitors</h1>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-cyan-300"
        />
      </div>
      {loading ? <p className="font-nunito text-gray-500">Loading...</p> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-cyan-50 border-b border-cyan-100">
                {['Name', 'Email', 'Phone', 'Age', 'Actions'].map(h => (
                  <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => (
                <tr key={v.visitor_id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="font-nunito text-sm font-semibold text-gray-800 px-4 py-3">
                    {editId === v.visitor_id
                      ? <input className="font-nunito border border-gray-300 rounded px-2 py-1 text-sm w-32" value={editForm.name ?? v.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
                      : v.name}
                  </td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{v.email}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{v.phone_number}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">
                    {editId === v.visitor_id
                      ? <input type="number" className="font-nunito border border-gray-300 rounded px-2 py-1 text-sm w-16" value={editForm.age ?? v.age ?? ''} onChange={e => setEditForm(f => ({ ...f, age: parseInt(e.target.value) }))} />
                      : v.age ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    {editId === v.visitor_id ? (
                      <div className="flex gap-2">
                        <button onClick={() => handleSave(v.visitor_id)} disabled={saving} className="font-nunito text-xs text-white bg-cyan-500 px-3 py-1 rounded hover:bg-cyan-600 disabled:opacity-50">Save</button>
                        <button onClick={() => setEditId(null)} className="font-nunito text-xs text-gray-500 hover:underline">Cancel</button>
                      </div>
                    ) : confirmDeleteId === v.visitor_id ? (
                      <div className="flex gap-2 items-center">
                        <span className="font-nunito text-xs text-gray-600">Sure?</span>
                        <button onClick={() => handleDelete(v.visitor_id)} className="font-nunito text-xs text-white bg-red-500 px-3 py-1 rounded hover:bg-red-600">Yes, delete</button>
                        <button onClick={() => setConfirmDeleteId(null)} className="font-nunito text-xs text-gray-500 hover:underline">Cancel</button>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <button onClick={() => { setEditId(v.visitor_id); setEditForm({}) }} className="font-nunito text-xs text-cyan-600 hover:underline">Edit</button>
                        <button onClick={() => setConfirmDeleteId(v.visitor_id)} className="font-nunito text-xs text-red-500 hover:underline">Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  )
}
