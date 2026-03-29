import { useState, useEffect } from 'react'
import StaffLayout from '../../components/staff/StaffLayout'
import { Badge } from '../../components/ui'
import api from '../../lib/api'

interface Report {
  booking_id: number
  visitor_name: string
  ride_name: string
  booking_date: string
  num_tickets: number
  status: string
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/staff/reports').then(r => setReports(r.data.reports)).finally(() => setLoading(false))
  }, [])

  return (
    <StaffLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Reports</h1>
      {loading ? (
        <p className="font-nunito text-gray-500">Loading reports...</p>
      ) : reports.length === 0 ? (
        <div className="bg-gray-50 rounded-2xl p-10 text-center">
          <p className="font-nunito text-gray-500">No reports available for your zone.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-teal-50 border-b border-teal-100">
                {['Booking ID', 'Visitor', 'Ride', 'Date', 'Tickets', 'Status'].map(h => (
                  <th key={h} className="font-cinzel text-xs font-bold text-teal-700 text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.booking_id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">#{r.booking_id}</td>
                  <td className="font-nunito text-sm font-semibold text-gray-800 px-4 py-3">{r.visitor_name}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{r.ride_name}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{r.booking_date}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{r.num_tickets}</td>
                  <td className="px-4 py-3"><Badge variant={r.status as 'checked-in'}>{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </StaffLayout>
  )
}
