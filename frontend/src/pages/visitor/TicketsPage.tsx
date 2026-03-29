import { useState, useEffect } from 'react'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { Badge, PriceTag } from '../../components/ui'
import api from '../../lib/api'

interface Booking {
  booking_id: number
  ride_name: string
  slot_date: string
  slot_time: string
  status: string
  num_tickets: number
  amount: number
  payment_status: string
}

export default function TicketsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState<number | null>(null)
  const [error, setError] = useState('')

  const fetchBookings = () => {
    api.get('/visitor/bookings').then(r => setBookings(r.data.bookings)).finally(() => setLoading(false))
  }

  useEffect(() => { fetchBookings() }, [])

  const handleCancel = async (bookingId: number) => {
    if (!confirm('Cancel this booking?')) return
    setCancelling(bookingId)
    try {
      await api.put(`/visitor/bookings/${bookingId}/cancel`)
      fetchBookings()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Cancellation failed')
    } finally {
      setCancelling(null)
    }
  }

  const statusVariant = (s: string) => s as 'confirmed' | 'cancelled' | 'checked-in'

  return (
    <VisitorLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-2">My Tickets</h1>
      <p className="font-nunito text-sm text-gray-500 mb-8">
        Show your Booking ID to Security Staff at the entrance for check-in.
      </p>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-6">{error}</div>
      )}
      {loading ? (
        <p className="font-nunito text-gray-500">Loading tickets...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-gray-50 rounded-2xl p-12 text-center">
          <p className="font-nunito text-gray-500 text-lg">No bookings yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map(b => (
            <div key={b.booking_id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              {/* Ticket header strip */}
              <div className={`px-5 py-3 flex items-center justify-between ${
                b.status === 'confirmed' ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                b.status === 'checked-in' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                'bg-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="font-cinzel font-bold text-white text-lg">{b.ride_name}</span>
                  <Badge variant={statusVariant(b.status)}>{b.status}</Badge>
                </div>
                <PriceTag amount={b.amount} size="sm" />
              </div>

              {/* Ticket body */}
              <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Booking ID — prominent, show to security */}
                <div className="flex-shrink-0 bg-gray-50 border-2 border-dashed border-purple-300 rounded-xl px-5 py-3 text-center min-w-[120px]">
                  <p className="font-nunito text-xs text-gray-400 mb-0.5">Booking ID</p>
                  <p className="font-cinzel text-2xl font-bold text-purple-600">#{b.booking_id}</p>
                  <p className="font-nunito text-xs text-gray-400 mt-0.5">Show to Security</p>
                </div>

                {/* Ride details */}
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-3 font-nunito text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Date</p>
                    <p className="font-semibold text-gray-800">{b.slot_date}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Time</p>
                    <p className="font-semibold text-gray-800">{b.slot_time}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Tickets</p>
                    <p className="font-semibold text-gray-800">{b.num_tickets} ticket{b.num_tickets > 1 ? 's' : ''}</p>
                  </div>
                </div>

                {/* Cancel button */}
                {b.status === 'confirmed' && (
                  <button
                    onClick={() => handleCancel(b.booking_id)}
                    disabled={cancelling === b.booking_id}
                    className="font-nunito text-xs font-semibold text-red-500 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50 flex-shrink-0"
                  >
                    {cancelling === b.booking_id ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </VisitorLayout>
  )
}
