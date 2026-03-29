import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import api from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'

interface Ride {
  ride_id: number
  ride_name: string
  zone_name: string
  duration: number
  min_height: number
  capacity: number
  status: string
}

interface Slot {
  slot_id: number
  slot_time: string
  date: string
  available_seats: number
}

// Emoji + gradient map by ride name keywords — no DB changes needed
const RIDE_THEME: Record<string, { emoji: string; gradient: string; bg: string }> = {
  default:          { emoji: '🎡', gradient: 'from-purple-400 to-pink-400',   bg: 'bg-gradient-to-br from-purple-100 to-pink-100' },
  thunderstrike:    { emoji: '⚡', gradient: 'from-yellow-400 to-orange-500', bg: 'bg-gradient-to-br from-yellow-100 to-orange-100' },
  nebula:           { emoji: '🚀', gradient: 'from-indigo-400 to-purple-500', bg: 'bg-gradient-to-br from-indigo-100 to-purple-100' },
  doom:             { emoji: '💀', gradient: 'from-gray-600 to-gray-900',     bg: 'bg-gradient-to-br from-gray-200 to-gray-300' },
  aqua:             { emoji: '🌊', gradient: 'from-cyan-400 to-blue-500',     bg: 'bg-gradient-to-br from-cyan-100 to-blue-100' },
  sky:              { emoji: '🎡', gradient: 'from-sky-400 to-blue-400',      bg: 'bg-gradient-to-br from-sky-100 to-blue-100' },
  carousel:         { emoji: '🎠', gradient: 'from-pink-400 to-rose-400',     bg: 'bg-gradient-to-br from-pink-100 to-rose-100' },
  dragon:           { emoji: '🐉', gradient: 'from-red-500 to-orange-500',    bg: 'bg-gradient-to-br from-red-100 to-orange-100' },
  jungle:           { emoji: '🌿', gradient: 'from-green-400 to-emerald-500', bg: 'bg-gradient-to-br from-green-100 to-emerald-100' },
  fire:             { emoji: '🔥', gradient: 'from-red-400 to-orange-400',    bg: 'bg-gradient-to-br from-red-100 to-orange-100' },
  ghost:            { emoji: '👻', gradient: 'from-violet-400 to-purple-500', bg: 'bg-gradient-to-br from-violet-100 to-purple-100' },
  splash:           { emoji: '💦', gradient: 'from-blue-400 to-cyan-400',     bg: 'bg-gradient-to-br from-blue-100 to-cyan-100' },
}

function getRideTheme(name: string) {
  const lower = name.toLowerCase()
  for (const key of Object.keys(RIDE_THEME)) {
    if (key !== 'default' && lower.includes(key)) return RIDE_THEME[key]
  }
  return RIDE_THEME.default
}

export default function RidesPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [rides, setRides] = useState<Ride[]>([])
  const [slots, setSlots] = useState<Record<number, Slot[]>>({})
  const [expanded, setExpanded] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'maintenance'>('all')

  useEffect(() => {
    api.get('/visitor/rides').then(r => setRides(r.data.rides)).finally(() => setLoading(false))
  }, [])

  const toggleRide = async (rideId: number) => {
    if (expanded === rideId) { setExpanded(null); return }
    setExpanded(rideId)
    if (!slots[rideId]) {
      const r = await api.get(`/visitor/rides/${rideId}/slots`)
      setSlots(s => ({ ...s, [rideId]: r.data.slots }))
    }
  }

  const handleBook = (slotId: number, rideName: string) => {
    if (!user) { navigate('/login'); return }
    navigate('/booking', { state: { slotId, rideName } })
  }

  const filtered = rides.filter(r => {
    const matchSearch = r.ride_name.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || r.status === filter
    return matchSearch && matchFilter
  })

  const activeCount = rides.filter(r => r.status === 'active').length

  return (
    <VisitorLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-cinzel text-3xl font-bold text-gray-800">All Rides</h1>
          <p className="font-nunito text-sm text-gray-500 mt-1">
            {rides.length} rides · {activeCount} open today
          </p>
        </div>
        <input
          type="text"
          placeholder="Search rides..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="font-nunito border border-gray-200 rounded-xl px-4 py-2 text-sm w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-purple-300"
        />
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {(['all', 'active', 'maintenance'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`font-nunito text-sm font-semibold px-4 py-1.5 rounded-full border transition-all ${
              filter === f
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent'
                : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
            }`}
          >
            {f === 'all' ? 'All' : f === 'active' ? 'Open' : 'Maintenance'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 animate-pulse">
              <div className="h-36 bg-gray-200 rounded-t-2xl" />
              <div className="p-5 space-y-3">
                <div className="h-5 bg-gray-200 rounded-lg w-2/3" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-10 bg-gray-200 rounded-lg" />
                  <div className="h-10 bg-gray-200 rounded-lg" />
                  <div className="h-10 bg-gray-200 rounded-lg" />
                  <div className="h-10 bg-gray-200 rounded-lg" />
                </div>
                <div className="h-10 bg-gray-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="font-nunito text-gray-500 text-center py-16">No rides found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(ride => {
            const theme = getRideTheme(ride.ride_name)
            const isActive = ride.status === 'active'
            const isExpanded = expanded === ride.ride_id
            const rideSlots = slots[ride.ride_id]

            return (
              <div
                key={ride.ride_id}
                className={`bg-white rounded-2xl shadow-sm overflow-hidden transition-shadow hover:shadow-lg border border-gray-100 ${!isActive ? 'opacity-75' : ''}`}
              >
                {/* Card hero */}
                <div className={`${theme.bg} h-36 flex items-center justify-center relative`}>
                  <span className="text-7xl drop-shadow-sm">{theme.emoji}</span>
                  {/* Status badge */}
                  <span className={`absolute top-3 left-3 font-nunito text-xs font-bold px-2.5 py-1 rounded-full ${
                    isActive ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'
                  }`}>
                    {isActive ? '● OPEN' : '● MAINTENANCE'}
                  </span>
                  {/* Zone badge */}
                  <span className="absolute top-3 right-3 font-nunito text-xs font-semibold bg-white/80 text-gray-700 px-2.5 py-1 rounded-full">
                    {ride.zone_name}
                  </span>
                </div>

                {/* Card body */}
                <div className="p-5">
                  <h2 className="font-cinzel text-lg font-bold text-gray-800 mb-3">{ride.ride_name}</h2>

                  <div className="grid grid-cols-2 gap-2 font-nunito text-sm mb-4">
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <span className="text-base">📍</span>
                      <span><span className="text-gray-400 text-xs">Zone</span><br/><span className="font-semibold text-gray-800">{ride.zone_name}</span></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <span className="text-base">⏱</span>
                      <span><span className="text-gray-400 text-xs">Duration</span><br/><span className="font-semibold text-gray-800">{ride.duration} min</span></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <span className="text-base">📏</span>
                      <span><span className="text-gray-400 text-xs">Min Height</span><br/><span className="font-semibold text-gray-800">{ride.min_height > 0 ? `${ride.min_height} cm` : 'All Ages'}</span></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <span className="text-base">👥</span>
                      <span><span className="text-gray-400 text-xs">Capacity</span><br/><span className="font-semibold text-gray-800">{ride.capacity} seats</span></span>
                    </div>
                  </div>

                  {/* Book / View Slots button */}
                  {isActive ? (
                    <button
                      onClick={() => toggleRide(ride.ride_id)}
                      className={`w-full font-nunito font-bold text-sm py-2.5 rounded-xl transition-all bg-gradient-to-r ${theme.gradient} text-white hover:opacity-90`}
                    >
                      {isExpanded ? '▲ Hide Slots' : '▼ View Slots'}
                    </button>
                  ) : (
                    <button disabled className="w-full font-nunito font-bold text-sm py-2.5 rounded-xl bg-gray-100 text-gray-400 cursor-not-allowed">
                      Under Maintenance
                    </button>
                  )}
                </div>

                {/* Slots panel */}
                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 space-y-2">
                    {!rideSlots ? (
                      <p className="font-nunito text-sm text-gray-400 text-center py-2">Loading slots...</p>
                    ) : rideSlots.length === 0 ? (
                      <p className="font-nunito text-sm text-gray-400 text-center py-2">No available slots</p>
                    ) : (
                      rideSlots.map(slot => (
                        <div key={slot.slot_id} className="flex items-center justify-between bg-white rounded-xl px-4 py-2.5 border border-gray-100 shadow-sm">
                          <div className="font-nunito text-sm">
                            <span className="font-bold text-gray-800">{slot.slot_time}</span>
                            <span className="text-gray-400 mx-1.5">·</span>
                            <span className="text-gray-500">{slot.date}</span>
                            <span className="text-gray-400 ml-1.5 text-xs">({slot.available_seats} left)</span>
                          </div>
                          <button
                            onClick={() => handleBook(slot.slot_id, ride.ride_name)}
                            className={`font-nunito text-xs font-bold bg-gradient-to-r ${theme.gradient} text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-all`}
                          >
                            Book
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </VisitorLayout>
  )
}
