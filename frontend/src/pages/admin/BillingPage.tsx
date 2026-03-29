import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Badge, PriceTag } from '../../components/ui'
import api from '../../lib/api'

interface Bill {
  bill_id: number
  booking_id: number
  amount: number
  payment_status: string
  bill_date: string
  payment_id: number | null
  payment_type: string | null
  payment_amount: number | null
  transaction_id: string | null
}

export default function BillingPage() {
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)

  const fetchBills = () => api.get('/admin/billing').then(r => setBills(r.data.bills)).finally(() => setLoading(false))
  useEffect(() => { fetchBills() }, [])

  const handleStatusChange = async (id: number, status: string) => {
    await api.put(`/admin/billing/${id}`, { payment_status: status })
    fetchBills()
  }

  const payStatusVariant = (s: string) => s as 'pending' | 'paid' | 'refunded'

  return (
    <AdminLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Billing & Payments</h1>
      {loading ? <p className="font-nunito text-gray-500">Loading...</p> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-cyan-50 border-b border-cyan-100">
                {['Bill ID', 'Booking', 'Amount', 'Date', 'Payment Status', 'Payment Type', 'Transaction', 'Update'].map(h => (
                  <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bills.map(b => (
                <tr key={b.bill_id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">#{b.bill_id}</td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">#{b.booking_id}</td>
                  <td className="px-4 py-3"><PriceTag amount={b.amount} size="sm" /></td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{b.bill_date}</td>
                  <td className="px-4 py-3"><Badge variant={payStatusVariant(b.payment_status)}>{b.payment_status}</Badge></td>
                  <td className="font-nunito text-sm text-gray-600 px-4 py-3">{b.payment_type || '—'}</td>
                  <td className="font-nunito text-xs text-gray-500 px-4 py-3">{b.transaction_id || '—'}</td>
                  <td className="px-4 py-3">
                    <select
                      value={b.payment_status}
                      onChange={e => handleStatusChange(b.bill_id, e.target.value)}
                      className="font-nunito text-xs border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-cyan-300"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="refunded">Refunded</option>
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
