import { useState, useEffect } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import { Badge } from '../../components/ui'
import api from '../../lib/api'

interface Ride {
  ride_id: number
  ride_name: string
  status: string
  capacity: number
  zone_name: string
  duration: number
  min_height: number
  designation: string
  shift_time: string
}

export default function MyRidePage() {
  const [ride, setRide] = useState<Ride | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/staff/my-ride')
      .then(r => setRide(r.data.ride))
      .catch(() => setError('Could not load ride details.'))
      .finally(() => setLoading(false))
  }, [])

  const statusVariant = (s: string) => s as 'active' | 'maintenance' | 'closed'

  return (
    <StaffLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">My Ride</h1>
      {loading ? (
        <p className="font-nunito text-gray-500">Loading...</p>
      ) : error ? (
        <p className="font-nunito text-red-500">{error}</p>
      ) : ride ? (
        <div className="max-w-lg">
          <div className="bg-white border-l-4 border-teal-500 rounded-2xl shadow-sm p-8">
            <div className="flex items-start justify-between mb-6">
              <h2 className="font-cinzel text-2xl font-bold text-gray-800">{ride.ride_name}</h2>
              <Badge variant={statusVariant(ride.status)}>{ride.status}</Badge>
            </div>
            <div className="space-y-4 font-nunito text-sm">
              {[
                { label: 'Zone', value: ride.zone_name },
                { label: 'Capacity', value: `${ride.capacity} seats` },
                { label: 'Duration', value: `${ride.duration} minutes` },
                { label: 'Min Height', value: `${ride.min_height} cm` },
                { label: 'Shift', value: ride.shift_time || 'Not assigned' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-2 border-b border-gray-50">
                  <span className="text-gray-500">{item.label}</span>
                  <span className="font-semibold text-gray-800">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </StaffLayout>
  )
}
