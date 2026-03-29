import { useState, useEffect } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import { Badge } from '../../components/ui'
import api from '../../lib/api'

interface Zone {
  zone_id: number
  zone_name: string
  capacity: number
  current_occupancy: number
  rides: Array<{ ride_id: number; ride_name: string; status: string; capacity: number; duration: number }>
}

export default function RideOperatorZonePage() {
  const [zone, setZone] = useState<Zone | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/staff/zone').then(r => setZone(r.data.zone)).finally(() => setLoading(false))
  }, [])

  const occupancyPct = zone ? Math.round((zone.current_occupancy / zone.capacity) * 100) : 0

  return (
    <StaffLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">My Zone</h1>
      {loading ? (
        <p className="font-nunito text-gray-500">Loading zone data...</p>
      ) : zone ? (
        <div className="max-w-2xl space-y-6">
          {/* Zone Stats */}
          <div className="bg-white border-l-4 border-teal-500 rounded-2xl shadow-sm p-6">
            <h2 className="font-cinzel text-xl font-bold text-gray-800 mb-4">{zone.zone_name}</h2>
            <div className="mb-4">
              <div className="flex justify-between font-nunito text-sm mb-2">
                <span className="text-gray-600">Occupancy</span>
                <span className="font-bold text-teal-600">{zone.current_occupancy} / {zone.capacity} ({occupancyPct}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${occupancyPct >= 80 ? 'bg-red-500' : 'bg-teal-500'}`}
                  style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                />
              </div>
              {occupancyPct >= 80 && (
                <p className="font-nunito text-xs text-red-500 mt-1">⚠️ Zone at {occupancyPct}% capacity — alert triggered</p>
              )}
            </div>
          </div>

          {/* Rides in Zone */}
          <div>
            <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-3">Rides in This Zone</h2>
            <div className="space-y-3">
              {zone.rides.map(ride => (
                <div key={ride.ride_id} className="bg-white border border-gray-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
                  <div>
                    <p className="font-cinzel font-bold text-gray-800">{ride.ride_name}</p>
                    <p className="font-nunito text-sm text-gray-500">{ride.capacity} seats · {ride.duration} min</p>
                  </div>
                  <Badge variant={ride.status as 'active' | 'maintenance' | 'closed'}>{ride.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </StaffLayout>
  )
}
