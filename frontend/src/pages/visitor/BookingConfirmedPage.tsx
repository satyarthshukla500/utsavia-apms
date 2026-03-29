import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useEffect } from 'react'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { PriceTag } from '../../components/ui'

interface BookingState {
  booking_id: number
  bill_id: number
  amount: number
  ride_name: string
  slot_time: string
  slot_date: string
  num_tickets: number
}

export default function BookingConfirmedPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as BookingState | null

  useEffect(() => {
    if (!state?.booking_id) navigate('/dashboard', { replace: true })
  }, [state, navigate])

  if (!state?.booking_id) return null

  return (
    <VisitorLayout>
      <div className="max-w-lg mx-auto mt-8">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-white text-4xl">✓</span>
          </div>
          <h1 className="font-cinzel text-3xl font-bold text-gray-800">Booking Confirmed!</h1>
          <p className="font-nunito text-gray-500 mt-2">Your ride has been successfully booked.</p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8 mb-6">
          <h2 className="font-cinzel text-lg font-bold text-gray-700 mb-5 pb-3 border-b border-gray-100">
            Booking Details
          </h2>
          <div className="space-y-4 font-nunito text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Booking ID</span>
              <span className="font-bold text-gray-800">#{state.booking_id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Ride</span>
              <span className="font-bold text-gray-800">{state.ride_name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Date</span>
              <span className="font-bold text-gray-800">{state.slot_date}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Time</span>
              <span className="font-bold text-gray-800">{state.slot_time}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Tickets</span>
              <span className="font-bold text-gray-800">{state.num_tickets}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
              <span className="text-gray-700 font-semibold">Total Amount</span>
              <PriceTag amount={state.amount} size="lg" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/tickets"
            className="flex-1 font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-3 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all text-center"
          >
            View My Tickets
          </Link>
          <Link
            to="/dashboard"
            className="flex-1 font-nunito font-bold text-sm bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-lg hover:bg-gray-50 transition-all text-center"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </VisitorLayout>
  )
}
