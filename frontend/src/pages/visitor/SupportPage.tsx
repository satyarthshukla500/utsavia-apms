import { useState } from 'react'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { Input } from '../../components/ui'

const FAQS = [
  { q: 'How do I book a ride?', a: 'Go to All Rides, select a ride, choose a slot, and click Book Now. You can also use the Book page from the navigation.' },
  { q: 'Can I cancel my booking?', a: 'Yes, you can cancel confirmed bookings from My Tickets page before the ride date.' },
  { q: 'How are prices calculated?', a: 'Each ticket is priced at ₹500. The total is calculated as number of tickets × ₹500.' },
  { q: 'What is the minimum height requirement?', a: 'Each ride has its own minimum height requirement shown on the ride card.' },
  { q: 'How does location tracking work?', a: 'You can enable/disable location sharing from Settings → Privacy. It helps us monitor crowd levels for your safety.' },
]

export default function SupportPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <VisitorLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-8">Support</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Contact Form */}
        <div>
          <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-5">Contact Us</h2>
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
            {submitted ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">✅</div>
                <p className="font-cinzel text-lg font-bold text-gray-800">Message Sent!</p>
                <p className="font-nunito text-gray-500 mt-2">We'll get back to you soon.</p>
                <button onClick={() => setSubmitted(false)} className="font-nunito text-sm text-purple-500 mt-4 hover:underline">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input label="Your Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                <Input label="Email Address" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
                <div className="flex flex-col gap-1">
                  <label className="font-nunito text-sm font-semibold text-gray-700">Message</label>
                  <textarea
                    className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all resize-none"
                    rows={4}
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all mt-2"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQ */}
        <div>
          <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-5">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-5 py-4 font-nunito font-semibold text-gray-800 flex justify-between items-center hover:bg-gray-50 transition-colors"
                >
                  {faq.q}
                  <span className="text-purple-500 text-lg">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 font-nunito text-sm text-gray-600 border-t border-gray-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </VisitorLayout>
  )
}
