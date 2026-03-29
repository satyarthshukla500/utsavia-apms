import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Badge, PriceTag } from '../../components/ui'
import api from '../../lib/api'

interface Booking {
  booking_id: number
  visitor_name: string
  ride_name: string
  booking_date: string
  booking_time: string
  status: string
  num_tickets: number
  amount: number
}

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const fetchBookings = () => {
    const params = new URLSearchParams()
    if (dateFilter) params.append('date', dateFilter)
    if (statusFilter) params.append('status', statusFilter)
    api.get(`/admin/bookings?${params}`).then(r => setBookings(r.data.bookings)).finally(() => setLoading(false))
  }

  useEffect(() => { fetchBookings() }, [dateFilter, statusFilter])

  const handleStatusChange = async (id: number, status: string) => {
    await api.put(`/admin/bookings/${id}`, { status })
    fetchBookings()
  }

  const statusVariant = (s: string) => s as 'confirmed' | 'cancelled' | 'checked-in'

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Manage Bookings</h1>
      <div className="flex gap-4 mb-6 flex-wrap">
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="font-nunito border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-300" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="font-nunito border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cyan-300">
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="checked-in">Checked In</option>
        </select>
        {(dateFilter || statusFilter) && (
          <button onClick={() => { setDateFilter(''); setStatusFilter('') }} className="font-nunito text-sm text-gray-500 hover:text-red-500">Clear filters</button>
        )}
      </div>
      {loading ? <p className="font-nunito text-gray-500">Loading...</p> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-cyan-50 border-b border-cyan-100">
                {['ID', 'Visitor', 'Ride', 'Date', 'Tickets', 'Amount', 'Status', 'Action'].map(h => (
                  <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.booking_id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">#{b.booking_id}</td>
                  <td className="font-nunito text-sm font-semibold text-gray-800 px-4 py-3">{b.visitor_name}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{b.ride_name}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{b.booking_date}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{b.num_tickets}</td>
                  <td className="px-4 py-3"><PriceTag amount={b.amount} size="sm" /></td>
                  <td className="px-4 py-3"><Badge variant={statusVariant(b.status)}>{b.status}</Badge></td>
                  <td className="px-4 py-3">
                    <select
                      value={b.status}
                      onChange={e => handleStatusChange(b.booking_id, e.target.value)}
                      className="font-nunito text-xs border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-cyan-300"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="checked-in">Checked In</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  )
}
