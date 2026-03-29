import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { PriceTag } from '../../components/ui'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api from '../../lib/api'

interface ReportsData {
  bookings_per_day: Array<{ booking_date: string; count: number }>
  total_revenue_inr: number
  ride_popularity: Array<{ ride_name: string; booking_count: number }>
  zone_occupancy_trends: Array<{ zone_name: string; occupancy_pct: number }>
}

const CYAN_SHADES = ['#22d3ee', '#06b6d4', '#0891b2', '#0e7490', '#155e75']

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/reports').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Reports & Analytics</h1>
      {loading ? <p className="font-nunito text-gray-500">Loading reports...</p> : data ? (
        <div className="space-y-10">
          {/* Revenue Summary */}
          <div className="bg-white border-l-4 border-cyan-400 rounded-xl p-6 shadow-sm inline-block">
            <p className="font-nunito text-sm text-gray-500 mb-1">Total Revenue (Paid)</p>
            <PriceTag amount={data.total_revenue_inr} size="lg" />
          </div>

          {/* Bookings Per Day */}
          <div>
            <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">Bookings Per Day (Last 30 Days)</h2>
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.bookings_per_day}>
                  <XAxis dataKey="booking_date" tick={{ fontSize: 10, fontFamily: 'Nunito' }} />
                  <YAxis tick={{ fontSize: 10, fontFamily: 'Nunito' }} />
                  <Tooltip contentStyle={{ fontFamily: 'Nunito', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ride Popularity */}
          <div>
            <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">Ride Popularity</h2>
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.ride_popularity} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'Nunito' }} />
                  <YAxis dataKey="ride_name" type="category" tick={{ fontSize: 10, fontFamily: 'Nunito' }} width={120} />
                  <Tooltip contentStyle={{ fontFamily: 'Nunito', fontSize: 12 }} />
                  <Bar dataKey="booking_count" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Zone Occupancy */}
          <div>
            <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">Zone Occupancy</h2>
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 flex items-center gap-8">
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie data={data.zone_occupancy_trends} dataKey="occupancy_pct" nameKey="zone_name" cx="50%" cy="50%" outerRadius={80}>
                    {data.zone_occupancy_trends.map((_, i) => (
                      <Cell key={i} fill={CYAN_SHADES[i % CYAN_SHADES.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontFamily: 'Nunito', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {data.zone_occupancy_trends.map((z, i) => (
                  <div key={z.zone_name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CYAN_SHADES[i % CYAN_SHADES.length] }} />
                    <span className="font-nunito text-sm text-gray-700">{z.zone_name}: <strong>{z.occupancy_pct}%</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AdminLayout>
  )
}
