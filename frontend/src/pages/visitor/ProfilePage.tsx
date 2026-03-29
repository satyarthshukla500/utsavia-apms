import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { Input } from '../../components/ui'
import api from '../../lib/api'

interface Profile {
  name: string
  email: string
  phone_number: string
  age: number | null
  contact_number: string
  address: string
  date_of_birth: string
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [form, setForm] = useState<Partial<Profile>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/visitor/profile').then(r => {
      setProfile(r.data.profile)
      setForm(r.data.profile)
    }).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError('')
    try {
      await api.put('/visitor/profile', form)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <VisitorLayout><p className="font-nunito text-gray-500">Loading...</p></VisitorLayout>

  return (
    <VisitorLayout>
      <div className="max-w-lg mx-auto">
        <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">My Profile</h1>
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
          {success && <div className="bg-green-50 border border-green-200 text-green-700 font-nunito text-sm rounded-lg px-4 py-3 mb-6">Profile updated successfully!</div>}
          {error && <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-6">{error}</div>}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Input label="Full Name" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input label="Email" type="email" value={profile?.email || ''} disabled className="opacity-60 cursor-not-allowed" />
            <Input label="Phone Number" value={form.phone_number || ''} onChange={e => setForm(f => ({ ...f, phone_number: e.target.value }))} />
            <Input label="Age" type="number" value={form.age ?? ''} onChange={e => setForm(f => ({ ...f, age: parseInt(e.target.value) || null }))} />
            <Input label="Contact Number" value={form.contact_number || ''} onChange={e => setForm(f => ({ ...f, contact_number: e.target.value }))} />
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Address</label>
              <textarea
                className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all resize-none"
                rows={3}
                value={form.address || ''}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              />
            </div>
            <Input label="Date of Birth" type="date" value={form.date_of_birth || ''} onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))} />
            <button
              type="submit"
              disabled={saving}
              className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 mt-2"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/settings/account')}
              className="font-nunito font-bold text-sm bg-white border border-gray-300 text-gray-600 px-5 py-2.5 rounded-lg hover:bg-gray-50 transition-all"
            >
              ⚙ Settings
            </button>
          </form>
        </div>
      </div>
    </VisitorLayout>
  )
}
