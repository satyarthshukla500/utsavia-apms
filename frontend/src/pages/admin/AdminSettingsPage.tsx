import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Input } from '../../components/ui'
import api from '../../lib/api'

interface Settings {
  operating_hours: string
  alert_threshold_pct: number
  ticket_price_inr: number
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    operating_hours: '09:00 - 21:00',
    alert_threshold_pct: 80,
    ticket_price_inr: 500,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/settings')
      .then(r => setSettings(r.data.settings))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError('')
    try {
      await api.put('/admin/settings', settings)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch {
      setError('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Settings</h1>
      {loading ? (
        <p className="font-nunito text-gray-500">Loading settings...</p>
      ) : (
        <div className="max-w-lg">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 font-nunito text-sm rounded-lg px-4 py-3 mb-6">
                Settings saved successfully!
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-6">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <Input
                label="Operating Hours"
                placeholder="e.g. 09:00 - 21:00"
                value={settings.operating_hours}
                onChange={e => setSettings(s => ({ ...s, operating_hours: e.target.value }))}
              />
              <div className="flex flex-col gap-1">
                <label className="font-nunito text-sm font-semibold text-gray-700">
                  Zone Alert Threshold (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={settings.alert_threshold_pct}
                  onChange={e => setSettings(s => ({ ...s, alert_threshold_pct: parseInt(e.target.value) || 80 }))}
                  className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:border-cyan-400 transition-all"
                />
                <p className="font-nunito text-xs text-gray-400">
                  Alert triggers when zone occupancy reaches this percentage (default: 80%)
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-nunito text-sm font-semibold text-gray-700">
                  Ticket Price (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={settings.ticket_price_inr}
                  onChange={e => setSettings(s => ({ ...s, ticket_price_inr: parseInt(e.target.value) || 500 }))}
                  className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:border-cyan-400 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="font-nunito font-bold text-sm bg-cyan-500 text-white px-5 py-2.5 rounded-lg hover:bg-cyan-600 transition-all disabled:opacity-50 mt-2"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
