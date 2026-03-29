import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../lib/api'

interface ZoneAlert {
  zone_id: number
  zone_name: string
  capacity: number
  current_count: number
  occupancy_pct: number
  alert: boolean
  alert_type: string | null
}

export default function ZoneAlertsPage() {
  const [alerts, setAlerts] = useState<ZoneAlert[]>([])
  const [loading, setLoading] = useState(true)

  const fetchAlerts = () => api.get('/admin/alerts').then(r => setAlerts(r.data.alerts)).finally(() => setLoading(false))

  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, 15000)
    return () => clearInterval(interval)
  }, [])

  const active = alerts.filter(a => a.alert)
  const normal = alerts.filter(a => !a.alert)

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-cinzel text-3xl font-bold text-gray-800">Zone Alerts</h1>
        <span className="font-nunito text-xs text-gray-400">Auto-refreshes every 15s</span>
      </div>

      {loading ? <p className="font-nunito text-gray-500">Loading...</p> : (
        <div className="space-y-8">
          {/* Active Alerts */}
          {active.length > 0 && (
            <div>
              <h2 className="font-cinzel text-lg font-bold text-red-600 mb-4">🚨 Active Alerts ({active.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {active.map(z => (
                  <div key={z.zone_id} className="bg-red-50 border border-red-200 rounded-xl p-5">
                    <div className="flex justify-between items-center mb-3">
                      <p className="font-cinzel font-bold text-red-700">{z.zone_name}</p>
                      <span className="font-nunito text-xs font-bold bg-red-500 text-white px-2 py-0.5 rounded-full">{z.alert_type}</span>
                    </div>
                    <div className="w-full bg-red-100 rounded-full h-3 mb-2">
                      <div className="h-3 rounded-full bg-red-500" style={{ width: `${Math.min(z.occupancy_pct, 100)}%` }} />
                    </div>
                    <p className="font-nunito text-sm text-red-600">{z.current_count}/{z.capacity} visitors · {z.occupancy_pct}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Zones */}
          <div>
            <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-4">All Zones</h2>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-cyan-50 border-b border-cyan-100">
                    {['Zone', 'Capacity', 'Current', 'Occupancy', 'Status'].map(h => (
                      <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {alerts.map(z => (
                    <tr key={z.zone_id} className={`border-b border-gray-50 ${z.alert ? 'bg-red-50' : 'hover:bg-gray-50'}`}>
                      <td className="font-nunito text-sm font-semibold text-gray-800 px-4 py-3">{z.zone_name}</td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{z.capacity}</td>
                      <td className="font-nunito text-sm text-gray-600 px-4 py-3">{z.current_count}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-100 rounded-full h-2">
                            <div className={`h-2 rounded-full ${z.alert ? 'bg-red-500' : 'bg-cyan-400'}`} style={{ width: `${Math.min(z.occupancy_pct, 100)}%` }} />
                          </div>
                          <span className={`font-nunito text-xs font-bold ${z.alert ? 'text-red-600' : 'text-cyan-600'}`}>{z.occupancy_pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-nunito text-xs font-bold px-2 py-0.5 rounded-full ${z.alert ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {z.alert ? 'ALERT' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
