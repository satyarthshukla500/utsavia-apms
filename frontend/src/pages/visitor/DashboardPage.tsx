import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { Badge, PriceTag } from '../../components/ui'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../lib/api'
import { useZoneAlerts } from '../../hooks/useZoneAlerts'

interface Booking {
  booking_id: number
  ride_name: string
  slot_date: string
  slot_time: string
  status: string
  num_tickets: number
  amount: number
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const zoneAlerts = useZoneAlerts()
  const [dismissed, setDismissed] = useState<number[]>([])

  useEffect(() => {
    api.get('/visitor/bookings').then(r => setBookings(r.data.bookings)).finally(() => setLoading(false))
  }, [])

  const upcoming = bookings.filter(b => b.status === 'confirmed')
  const past = bookings.filter(b => b.status === 'checked-in' || b.status === 'cancelled')
  const visibleAlerts = zoneAlerts.filter(a => !dismissed.includes(a.zone_id))

  return (
    <VisitorLayout>
      {/* Zone Alert Banners */}
      {visibleAlerts.map(alert => (
        <div key={alert.zone_id} className="bg-orange-500 text-white px-4 py-3 rounded-xl flex items-start justify-between gap-4 mb-4">
          <p className="font-nunito text-sm">
            ⚠️ <span className="font-semibold">Zone Alert</span> — {alert.zone_name} is currently crowded ({alert.occupancy_pct}% capacity). Please consider visiting other zones for a better experience.
          </p>
          <button
            onClick={() => setDismissed(prev => [...prev, alert.zone_id])}
            className="shrink-0 text-white opacity-80 hover:opacity-100 text-lg leading-none"
            aria-label="Dismiss alert"
          >
            ✕
          </button>
        </div>
      ))}

      <div className="mb-8">
        <h1 className="font-cinzel text-3xl font-bold text-gray-800">My Dashboard</h1>
        <p className="font-nunito text-gray-500 mt-1">Welcome back, {user?.name || 'Visitor'}</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Upcoming Rides', value: upcoming.length, color: 'from-purple-500 to-pink-500' },
          { label: 'Past Visits', value: past.filter(b => b.status === 'checked-in').length, color: 'from-pink-500 to-purple-500' },
          { label: 'Total Bookings', value: bookings.length, color: 'from-purple-400 to-pink-400' },
        ].map(stat => (
          <div key={stat.label} className={`bg-gradient-to-r ${stat.color} rounded-2xl p-6 text-white`}>
            <p className="font-nunito text-sm opacity-80">{stat.label}</p>
            <p className="font-cinzel text-4xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Upcoming Bookings */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-cinzel text-xl font-bold text-gray-800">Upcoming Rides</h2>
          <Link to="/booking" className="font-nunito text-sm font-semibold text-purple-500 hover:underline">+ Book a Ride</Link>
        </div>
        {loading ? (
          <p className="font-nunito text-gray-500">Loading...</p>
        ) : upcoming.length === 0 ? (
          <div className="bg-gray-50 rounded-2xl p-8 text-center">
            <p className="font-nunito text-gray-500">No upcoming rides. <Link to="/rides" className="text-purple-500 font-semibold hover:underline">Browse rides</Link></p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map(b => (
              <div key={b.booking_id} className="bg-white border border-purple-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
                <div>
                  <p className="font-cinzel font-bold text-gray-800">{b.ride_name}</p>
                  <p className="font-nunito text-sm text-gray-500">{b.slot_date} at {b.slot_time} · {b.num_tickets} ticket{b.num_tickets > 1 ? 's' : ''}</p>
                </div>
                <div className="flex items-center gap-3">
                  <PriceTag amount={b.amount} size="sm" />
                  <Badge variant="confirmed">confirmed</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/tickets', label: 'My Tickets', icon: '🎟️' },
          { to: '/rides', label: 'All Rides', icon: '🎢' },
          { to: '/profile', label: 'My Profile', icon: '👤' },
          { to: '/support', label: 'Support', icon: '💬' },
        ].map(link => (
          <Link key={link.to} to={link.to} className="bg-white border border-gray-100 rounded-xl p-4 text-center hover:shadow-md transition-shadow">
            <div className="text-2xl mb-2">{link.icon}</div>
            <p className="font-nunito text-sm font-semibold text-gray-700">{link.label}</p>
          </Link>
        ))}
      </div>
    </VisitorLayout>
  )
}
