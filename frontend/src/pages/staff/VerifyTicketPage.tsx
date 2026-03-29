import { useState } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import { Input, Badge } from '../../components/ui'
import api from '../../lib/api'

interface TicketInfo {
  booking_id: number
  visitor_name: string
  ride_name: string
  slot_time: string
  slot_date: string
  status: string
  num_tickets: number
  zone_name?: string
}

interface VerifyResponse {
  booking: TicketInfo
  just_checked_in: boolean
  checked_in_today: number
}

export default function VerifyTicketPage() {
  const [bookingId, setBookingId] = useState('')
  const [result, setResult] = useState<VerifyResponse | null>(null)
  const [error, setError] = useState<{ message: string; type: 'error' | 'warning' } | null>(null)
  const [loading, setLoading] = useState(false)
  const [checkedInToday, setCheckedInToday] = useState<number | null>(null)

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookingId.trim()) return
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const res = await api.post('/staff/verify-ticket', { booking_id: parseInt(bookingId) })
      setResult(res.data)
      setCheckedInToday(res.data.checked_in_today)
      setBookingId('')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string }; status?: number } }
      const msg = e.response?.data?.error || 'Booking not found'
      if (msg.toLowerCase().includes('checked') || msg.toLowerCase().includes('already')) {
        setError({ message: 'Already Checked In', type: 'warning' })
      } else if (msg.toLowerCase().includes('not found') || e.response?.status === 404) {
        setError({ message: 'Booking not found', type: 'error' })
      } else {
        setError({ message: msg, type: 'error' })
      }
    } finally {
      setLoading(false)
    }
  }

  const statusVariant = (s: string) => s as 'confirmed' | 'cancelled' | 'checked-in'

  return (
    <StaffLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-cinzel text-3xl font-bold text-gray-800">Verify Ticket</h1>
        <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2 text-center">
          <p className="font-nunito text-xs text-teal-600">Checked in today</p>
          <p className="font-cinzel text-2xl font-bold text-teal-700">{checkedInToday ?? '—'}</p>
        </div>
      </div>

      <div className="max-w-md">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
          <form onSubmit={handleVerify} className="flex flex-col gap-5">
            <Input
              label="Booking ID"
              type="number"
              placeholder="Enter visitor's booking ID"
              value={bookingId}
              onChange={e => setBookingId(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="font-nunito font-bold text-sm bg-teal-500 text-white px-5 py-2.5 rounded-lg hover:bg-teal-600 transition-all disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify & Check In'}
            </button>
          </form>

          {error && (
            <div className={`mt-5 font-nunito text-sm rounded-lg px-4 py-3 border ${
              error.type === 'warning'
                ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                : 'bg-red-50 border-red-200 text-red-600'
            }`}>
              {error.type === 'warning' ? '⚠️' : '❌'} {error.message}
            </div>
          )}

          {result && (
            <div className={`mt-6 rounded-xl p-5 space-y-3 border ${
              result.just_checked_in
                ? 'bg-green-50 border-green-200'
                : result.booking.status === 'checked-in'
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-teal-50 border-teal-200'
            }`}>
              {result.just_checked_in ? (
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">✅</span>
                  <p className="font-cinzel font-bold text-green-700">Visitor Checked In!</p>
                </div>
              ) : result.booking.status === 'checked-in' ? (
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">⚠️</span>
                  <p className="font-cinzel font-bold text-yellow-700">Already Checked In</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">ℹ️</span>
                  <p className="font-cinzel font-bold text-teal-700">Ticket Verified</p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <p className="font-cinzel font-bold text-gray-800">Booking #{result.booking.booking_id}</p>
                <Badge variant={statusVariant(result.booking.status)}>{result.booking.status}</Badge>
              </div>

              <div className="font-nunito text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Visitor</span>
                  <span className="font-semibold text-gray-800">{result.booking.visitor_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Ride</span>
                  <span className="font-semibold text-gray-800">{result.booking.ride_name}</span>
                </div>
                {result.booking.zone_name && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Zone</span>
                    <span className="font-semibold text-gray-800">{result.booking.zone_name}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Date</span>
                  <span className="font-semibold text-gray-800">{result.booking.slot_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Time</span>
                  <span className="font-semibold text-gray-800">{result.booking.slot_time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tickets</span>
                  <span className="font-semibold text-gray-800">{result.booking.num_tickets}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-4 bg-gray-50 rounded-xl px-5 py-4">
          <p className="font-nunito text-xs text-gray-500">
            <span className="font-semibold text-gray-700">How it works:</span> Enter the visitor's Booking ID shown on their ticket.
            If the booking is confirmed, it will be automatically checked in and the visitor will appear on the Admin Live Map.
          </p>
        </div>
      </div>
    </StaffLayout>
  )
}
