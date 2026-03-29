import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../lib/api'

interface DashboardData {
  total_visitors: number
  bookings_today: number
  zone_summaries: Array<{ zone_id: number; zone_name: string; capacity: number; current_count: number; occupancy_pct: number }>
  active_alerts: number
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = () => {
    api.get('/admin/dashboard').then(r => setData(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [])

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-cinzel text-3xl font-bold text-gray-800">Dashboard</h1>
        <span className="font-nunito text-xs text-gray-400">Auto-refreshes every 15s</span>
      </div>

      {loading ? (
        <p className="font-nunito text-gray-500">Loading dashboard...</p>
      ) : data ? (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Total Visitors', value: data.total_visitors, color: 'border-cyan-400', text: 'text-cyan-600' },
              { label: 'Bookings Today', value: data.bookings_today, color: 'border-blue-400', text: 'text-blue-600' },
              { label: 'Active Alerts', value: data.active_alerts, color: 'border-red-400', text: 'text-red-600' },
              { label: 'Zones Monitored', value: data.zone_summaries.length, color: 'border-green-400', text: 'text-green-600' },
            ].map(stat => (
              <div key={stat.label} className={`bg-white border-l-4 ${stat.color} rounded-xl p-5 shadow-sm`}>
                <p className="font-nunito text-sm text-gray-500">{stat.label}</p>
                <p className={`font-cinzel text-4xl font-bold mt-1 ${stat.text}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Active Alerts Banner */}
          {data.active_alerts > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 mb-8 flex items-center gap-3">
              <span className="text-2xl">🚨</span>
              <p className="font-nunito font-semibold text-red-700">{data.active_alerts} zone{data.active_alerts > 1 ? 's' : ''} at or above 80% capacity</p>
            </div>
          )}

          {/* Zone Occupancy */}
          <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">Zone Occupancy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.zone_summaries.map(zone => (
              <div key={zone.zone_id} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <p className="font-cinzel font-bold text-gray-800">{zone.zone_name}</p>
                  <span className={`font-nunito text-sm font-bold ${zone.occupancy_pct >= 80 ? 'text-red-600' : 'text-cyan-600'}`}>
                    {zone.occupancy_pct}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${zone.occupancy_pct >= 80 ? 'bg-red-500' : 'bg-cyan-400'}`}
                    style={{ width: `${Math.min(zone.occupancy_pct, 100)}%` }}
                  />
                </div>
                <p className="font-nunito text-xs text-gray-500 mt-1">{zone.current_count} / {zone.capacity} visitors</p>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </AdminLayout>
  )
}
