import { useState } from 'react'
import { Link } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { useAuth } from '../../contexts/AuthContext'
import { useZoneAlerts } from '../../hooks/useZoneAlerts'

export default function HomePage() {
  const { user } = useAuth()
  const zoneAlerts = useZoneAlerts()
  const [dismissed, setDismissed] = useState<number[]>([])

  const visibleAlerts = zoneAlerts.filter(a => !dismissed.includes(a.zone_id))

  return (
    <VisitorLayout fullWidth>
      {/* Zone Alert Banners */}
      {visibleAlerts.map(alert => (
        <div key={alert.zone_id} className="bg-orange-500 text-white px-4 py-3 flex items-start justify-between gap-4">
          <p className="font-nunito text-sm">
            ⚠️ <span className="font-semibold">Zone Alert</span> — {alert.zone_name} is currently crowded ({alert.occupancy_pct}% capacity). Please consider visiting other zones for a better experience.
          </p>
          <button
            onClick={() => setDismissed(prev => [...prev, alert.zone_id])}
            className="shrink-0 text-white opacity-80 hover:opacity-100 text-lg leading-none"
            aria-label="Dismiss alert"
          >
            ✕
          </button>
        </div>
      ))}

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-purple-500 to-pink-500 text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-cinzel text-5xl md:text-6xl font-bold mb-6 drop-shadow-lg">
            Welcome to Utsavia
          </h1>
          <p className="font-nunito text-xl md:text-2xl mb-10 opacity-90">
            Experience the thrill of a lifetime. Book your rides, explore zones, and create unforgettable memories.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/rides"
              className="font-nunito font-bold text-lg bg-white text-purple-600 px-8 py-3 rounded-xl hover:bg-gray-50 transition-all shadow-lg"
            >
              Explore Rides
            </Link>
            {!user && (
              <Link
                to="/register"
                className="font-nunito font-bold text-lg bg-transparent border-2 border-white text-white px-8 py-3 rounded-xl hover:bg-white hover:text-purple-600 transition-all"
              >
                Get Started
              </Link>
            )}
            {user && (
              <Link
                to="/booking"
                className="font-nunito font-bold text-lg bg-transparent border-2 border-white text-white px-8 py-3 rounded-xl hover:bg-white hover:text-purple-600 transition-all"
              >
                Book a Ride
              </Link>
            )}
          </div>
        </div>
        {/* Decorative circles */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-pink-300 opacity-20 rounded-full blur-3xl" />
      </section>

      {/* Highlights Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-cinzel text-3xl font-bold text-center text-gray-800 mb-12">
          Why Choose Utsavia?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: '🎢',
              title: 'Thrilling Rides',
              desc: "From gentle carousels to heart-pounding roller coasters — there's something for everyone.",
            },
            {
              icon: '🎟️',
              title: 'Easy Booking',
              desc: 'Book your ride slots in seconds. No queues, no hassle — just pure fun.',
            },
            {
              icon: '🛡️',
              title: 'Safe & Secure',
              desc: 'Real-time zone monitoring and trained staff ensure your safety at every step.',
            },
          ].map((item) => (
            <div key={item.title} className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="text-5xl mb-4">{item.icon}</div>
              <h3 className="font-cinzel text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
              <p className="font-nunito text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      {!user && (
        <section className="bg-gray-50 py-16 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-cinzel text-3xl font-bold text-gray-800 mb-4">Ready to Begin?</h2>
            <p className="font-nunito text-gray-600 mb-8">Create your account and start booking rides today.</p>
            <Link
              to="/register"
              className="font-nunito font-bold text-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white px-10 py-3 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg"
            >
              Create Account
            </Link>
          </div>
        </section>
      )}
    </VisitorLayout>
  )
}
