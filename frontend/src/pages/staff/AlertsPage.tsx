import { useState, useEffect } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import { Input } from '../../components/ui'
import api from '../../lib/api'

interface Alert {
  zone_id: number
  zone_name: string
  occupancy_pct: number
  capacity: number
  current_count: number
  alert_type: string
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ zone_id: '', alert_type: 'crowd', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    api.get('/staff/alerts').then(r => setAlerts(r.data.alerts)).finally(() => setLoading(false))
  }, [])

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.zone_id) { setFormError('Zone ID is required'); return }
    setFormError('')
    setSubmitting(true)
    try {
      await api.post('/staff/alerts', { zone_id: parseInt(form.zone_id), alert_type: form.alert_type, description: form.description })
      setSubmitted(true)
      setForm({ zone_id: '', alert_type: 'crowd', description: '' })
      setTimeout(() => setSubmitted(false), 3000)
    } catch {
      setFormError('Failed to report alert')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StaffLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Alerts</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Alerts */}
        <div>
          <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-4">Active Zone Alerts</h2>
          {loading ? (
            <p className="font-nunito text-gray-500">Loading...</p>
          ) : alerts.length === 0 ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <p className="font-nunito text-green-700 font-semibold">✅ No active alerts</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <div key={i} className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-cinzel font-bold text-red-700">{alert.zone_name}</p>
                    <span className="font-nunito text-xs font-bold bg-red-500 text-white px-2 py-0.5 rounded-full">{alert.alert_type}</span>
                  </div>
                  <p className="font-nunito text-sm text-red-600">{alert.current_count}/{alert.capacity} visitors ({alert.occupancy_pct}%)</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Report New Alert */}
        <div>
          <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-4">Report New Alert</h2>
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
            {submitted && <div className="bg-teal-50 border border-teal-200 text-teal-700 font-nunito text-sm rounded-lg px-4 py-3 mb-4">Alert reported successfully!</div>}
            {formError && <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-4">{formError}</div>}
            <form onSubmit={handleReport} className="flex flex-col gap-4">
              <Input label="Zone ID" type="number" placeholder="e.g. 1" value={form.zone_id} onChange={e => setForm(f => ({ ...f, zone_id: e.target.value }))} />
              <div className="flex flex-col gap-1">
                <label className="font-nunito text-sm font-semibold text-gray-700">Alert Type</label>
                <select className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-300" value={form.alert_type} onChange={e => setForm(f => ({ ...f, alert_type: e.target.value }))}>
                  <option value="crowd">Crowd</option>
                  <option value="safety">Safety</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-nunito text-sm font-semibold text-gray-700">Description</label>
                <textarea className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <button type="submit" disabled={submitting} className="font-nunito font-bold text-sm bg-teal-500 text-white px-5 py-2.5 rounded-lg hover:bg-teal-600 transition-all disabled:opacity-50">
                {submitting ? 'Reporting...' : 'Report Alert'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </StaffLayout>
  )
}
