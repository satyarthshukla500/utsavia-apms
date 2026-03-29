import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { Input, PriceTag } from '../../components/ui'
import api from '../../lib/api'

interface Ride {
  ride_id: number
  ride_name: string
  zone_name: string
  duration: number
}

interface Slot {
  slot_id: number
  slot_time: string
  date: string
  available_seats: number
}

const TICKET_PRICE = 500

export default function BookingPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as { slotId?: number; rideName?: string } | null

  const [rides, setRides] = useState<Ride[]>([])
  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [selectedRideId, setSelectedRideId] = useState<number | ''>('')
  const [selectedSlotId, setSelectedSlotId] = useState<number | ''>(locationState?.slotId ?? '')
  const [numTickets, setNumTickets] = useState<string>('1')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/visitor/rides').then(r =>
      setRides(r.data.rides.filter((ride: Ride & { status: string }) => ride.status === 'active'))
    )
  }, [])

  useEffect(() => {
    if (!selectedRideId) { setSlots([]); return }
    setSlotsLoading(true)
    api.get(`/visitor/rides/${selectedRideId}/slots`)
      .then(r => setSlots(r.data.slots))
      .finally(() => setSlotsLoading(false))
  }, [selectedRideId])

  const ticketCount = Math.max(1, parseInt(numTickets) || 1)
  const totalPrice = ticketCount * TICKET_PRICE

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSlotId) { setError('Please select a slot'); return }
    if (ticketCount < 1) { setError('At least 1 ticket required'); return }
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/visitor/bookings', {
        slot_id: selectedSlotId,
        num_tickets: ticketCount,
      })
      const { booking_id, bill_id, amount } = res.data
      const slot = slots.find(s => s.slot_id === selectedSlotId)
      const ride = rides.find(r => r.ride_id === selectedRideId)
      navigate('/booking-confirmed', {
        state: {
          booking_id,
          bill_id,
          amount,
          ride_name: ride?.ride_name ?? locationState?.rideName ?? '',
          slot_time: slot?.slot_time ?? '',
          slot_date: slot?.date ?? '',
          num_tickets: ticketCount,
        },
      })
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } }
      setError(axiosErr.response?.data?.error || 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <VisitorLayout>
      <div className="max-w-lg mx-auto mt-8">
        <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Book a Ride</h1>
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-6">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Ride Selector */}
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Select Ride</label>
              <select
                className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all"
                value={selectedRideId}
                onChange={e => { setSelectedRideId(Number(e.target.value)); setSelectedSlotId('') }}
              >
                <option value="">-- Choose a ride --</option>
                {rides.map(r => (
                  <option key={r.ride_id} value={r.ride_id}>
                    {r.ride_name} ({r.zone_name})
                  </option>
                ))}
              </select>
            </div>

            {/* Slot Selector */}
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Select Slot</label>
              <select
                className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all disabled:opacity-50"
                value={selectedSlotId}
                onChange={e => setSelectedSlotId(Number(e.target.value))}
                disabled={!selectedRideId && !locationState?.slotId}
              >
                <option value="">-- Choose a slot --</option>
                {slotsLoading && <option disabled>Loading slots...</option>}
                {!slotsLoading && selectedRideId && slots.length === 0 && (
                  <option disabled>No available slots for this ride</option>
                )}
                {slots.map(s => (
                  <option key={s.slot_id} value={s.slot_id}>
                    {s.date} at {s.slot_time} ({s.available_seats} seats left)
                  </option>
                ))}
                {locationState?.slotId && slots.length === 0 && (
                  <option value={locationState.slotId}>Selected slot</option>
                )}
              </select>
            </div>

            {/* Number of Tickets */}
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Number of Tickets</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNumTickets(String(Math.max(1, ticketCount - 1)))}
                  className="w-9 h-9 rounded-lg border border-gray-300 font-nunito font-bold text-lg text-gray-700 hover:bg-gray-50 flex items-center justify-center"
                >−</button>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={numTickets}
                  onChange={e => setNumTickets(e.target.value)}
                  onBlur={() => setNumTickets(String(Math.max(1, Math.min(10, parseInt(numTickets) || 1))))}
                  className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all w-24 text-center"
                />
                <button
                  type="button"
                  onClick={() => setNumTickets(String(Math.min(10, ticketCount + 1)))}
                  className="w-9 h-9 rounded-lg border border-gray-300 font-nunito font-bold text-lg text-gray-700 hover:bg-gray-50 flex items-center justify-center"
                >+</button>
              </div>
            </div>

            {/* Price Preview */}
            <div className="bg-purple-50 rounded-xl px-5 py-4 flex items-center justify-between">
              <span className="font-nunito text-sm font-semibold text-gray-700">
                {ticketCount} ticket{ticketCount > 1 ? 's' : ''} × ₹{TICKET_PRICE}
              </span>
              <PriceTag amount={totalPrice} size="lg" />
            </div>

            <button
              type="submit"
              disabled={loading || !selectedSlotId}
              className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-3 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50"
            >
              {loading ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      </div>
    </VisitorLayout>
  )
}
