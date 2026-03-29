import { useState } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import { Input, Badge } from '../../components/ui'
import api from '../../lib/api'

interface CheckinResult {
  booking_id: number
  status: string
}

export default function CheckinPage() {
  const [bookingId, setBookingId] = useState('')
  const [result, setResult] = useState<CheckinResult | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookingId.trim()) return
    setError('')
    setResult(null)
    setLoading(true)
    try {
      await api.post('/staff/checkin', { booking_id: parseInt(bookingId) })
      setResult({ booking_id: parseInt(bookingId), status: 'checked-in' })
      setBookingId('')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Check-in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StaffLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Check-in Visitors</h1>
      <div className="max-w-md">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
          <form onSubmit={handleCheckin} className="flex flex-col gap-5">
            <Input
              label="Booking ID"
              type="number"
              placeholder="Enter booking ID"
              value={bookingId}
              onChange={e => setBookingId(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="font-nunito font-bold text-sm bg-teal-500 text-white px-5 py-2.5 rounded-lg hover:bg-teal-600 transition-all disabled:opacity-50"
            >
              {loading ? 'Checking in...' : 'Check In'}
            </button>
          </form>

          {error && (
            <div className="mt-5 bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-5 bg-teal-50 border border-teal-200 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="font-nunito font-bold text-teal-700">Visitor Checked In!</p>
                  <p className="font-nunito text-sm text-teal-600">Booking #{result.booking_id}</p>
                </div>
                <Badge variant="checked-in">checked-in</Badge>
              </div>
            </div>
          )}
        </div>
      </div>
    </StaffLayout>
  )
}
