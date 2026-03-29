import { useState, useEffect } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import api from '../../lib/api'

interface Slot {
  slot_id: number
  slot_time: string
  available_seats: number
  ride_name: string
}

export default function TodaysSlotsPage() {
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/staff/slots/today').then(r => setSlots(r.data.slots)).finally(() => setLoading(false))
  }, [])

  return (
    <StaffLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Today's Slots</h1>
      {loading ? (
        <p className="font-nunito text-gray-500">Loading slots...</p>
      ) : slots.length === 0 ? (
        <div className="bg-gray-50 rounded-2xl p-10 text-center">
          <p className="font-nunito text-gray-500">No slots scheduled for today.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden max-w-2xl">
          <table className="w-full">
            <thead>
              <tr className="bg-teal-50 border-b border-teal-100">
                <th className="font-cinzel text-sm font-bold text-teal-700 text-left px-6 py-3">Slot Time</th>
                <th className="font-cinzel text-sm font-bold text-teal-700 text-left px-6 py-3">Ride</th>
                <th className="font-cinzel text-sm font-bold text-teal-700 text-right px-6 py-3">Available Seats</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot.slot_id} className={`border-b border-gray-50 ${slot.available_seats <= 5 ? 'bg-teal-50' : ''}`}>
                  <td className="font-nunito text-sm font-semibold text-gray-800 px-6 py-3">{slot.slot_time}</td>
                  <td className="font-nunito text-sm text-gray-600 px-6 py-3">{slot.ride_name}</td>
                  <td className={`font-nunito text-sm font-bold text-right px-6 py-3 ${slot.available_seats <= 5 ? 'text-teal-600' : 'text-gray-800'}`}>
                    {slot.available_seats}
                    {slot.available_seats <= 5 && <span className="ml-2 text-xs text-teal-500">Low</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </StaffLayout>
  )
}
