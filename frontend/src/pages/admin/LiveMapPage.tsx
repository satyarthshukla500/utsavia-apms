import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../lib/api'

interface VisitorLocation {
  location_id: number
  visitor_id: number
  zone_id: number
  zone_name: string
  capacity: number
  timestamp: string
  location_status: string
  visitor_name: string
  phone_number: string
}

interface ZoneSummary {
  zone_id: number
  zone_name: string
  capacity: number
  current_count: number
}

interface LiveMapData {
  visitors: VisitorLocation[]
  zones: ZoneSummary[]
}

function getOccupancyColor(current: number, capacity: number) {
  const pct = capacity > 0 ? (current / capacity) * 100 : 0
  if (pct >= 80) return { bar: 'bg-red-500', text: 'text-red-600', border: 'border-red-200', bg: 'bg-red-50' }
  if (pct >= 60) return { bar: 'bg-yellow-400', text: 'text-yellow-600', border: 'border-yellow-200', bg: 'bg-yellow-50' }
  return { bar: 'bg-green-500', text: 'text-green-600', border: 'border-green-200', bg: 'bg-green-50' }
}

function formatTime(ts: string) {
  if (!ts) return '—'
  const d = new Date(ts)
  return isNaN(d.getTime()) ? ts : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

const ZONE_OPTIONS = ['All Zones', 'Zone A', 'Zone B', 'Zone C', 'Zone D']

export default function LiveMapPage() {
  const [data, setData] = useState<LiveMapData | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<string>('')
  const [selectedZone, setSelectedZone] = useState('All Zones')
  const [showVisitors, setShowVisitors] = useState(true)

  const fetchData = () => {
    api.get('/admin/live-map')
      .then(r => {
        setData(r.data)
        setLastUpdated(new Date().toLocaleTimeString('en-IN'))
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [])

  const totalVisitors = data?.visitors.length ?? 0

  const filteredZones = selectedZone === 'All Zones'
    ? (data?.zones ?? [])
    : (data?.zones ?? []).filter(z => z.zone_name === selectedZone)

  const filteredVisitors = selectedZone === 'All Zones'
    ? (data?.visitors ?? [])
    : (data?.visitors ?? []).filter(v => v.zone_name === selectedZone)

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-cinzel text-3xl font-bold text-gray-800">Live Visitor Map</h1>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
              <span className="font-nunito text-xs font-semibold text-green-600">LIVE</span>
            </span>
          </div>
          <p className="font-nunito text-sm text-gray-500 mt-1">
            Real-time visitor locations updated on check-in
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-nunito text-xs text-gray-400">
            Last updated: {lastUpdated || '—'} · Auto-refreshes every 15s
          </span>
          <select
            value={selectedZone}
            onChange={e => setSelectedZone(e.target.value)}
            className="font-nunito text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:border-cyan-400 text-gray-700"
          >
            {ZONE_OPTIONS.map(z => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
          <button
            onClick={() => setShowVisitors(v => !v)}
            className={`font-nunito text-sm font-semibold px-4 py-1.5 rounded-lg border transition-colors ${
              showVisitors
                ? 'bg-cyan-500 text-white border-cyan-500 hover:bg-cyan-600'
                : 'bg-white text-cyan-600 border-cyan-300 hover:bg-cyan-50'
            }`}
          >
            {showVisitors ? 'Hide Visitors' : 'Show Visitors'}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="font-nunito text-gray-500">Loading live map...</p>
      ) : (
        <>
          {/* Total visitors stat card */}
          <div className="bg-white border-l-4 border-cyan-400 rounded-xl p-5 shadow-sm inline-flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-full bg-cyan-50 flex items-center justify-center text-2xl">👥</div>
            <div>
              <p className="font-nunito text-sm text-gray-500">Visitors Currently Inside</p>
              <p className="font-cinzel text-4xl font-bold text-cyan-500">{totalVisitors}</p>
            </div>
          </div>

          {/* Empty state */}
          {totalVisitors === 0 ? (
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-12 text-center mb-8">
              <div className="text-5xl mb-4">🎡</div>
              <p className="font-cinzel text-lg font-bold text-gray-700 mb-2">No visitors have checked in yet.</p>
              <p className="font-nunito text-sm text-gray-500">
                Visitors appear here after Security Staff verifies their ticket.
              </p>
            </div>
          ) : (
            <>
              {/* SVG Park Map */}
              <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">Park Map</h2>
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-8">
                <svg viewBox="0 0 520 340" className="w-full max-w-2xl mx-auto block" style={{ fontFamily: 'inherit' }}>
                  {/* Park boundary */}
                  <rect x="10" y="10" width="500" height="320" rx="16" ry="16"
                    fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />

                  {/* Park title */}
                  <text x="260" y="34" textAnchor="middle" fontSize="11" fontWeight="bold"
                    fill="#94a3b8" letterSpacing="2">UTSAVIA AMUSEMENT PARK</text>

                  {/* Central path lines */}
                  <line x1="260" y1="50" x2="260" y2="330" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="6,4" />
                  <line x1="10" y1="190" x2="510" y2="190" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="6,4" />

                  {/* Entrance */}
                  <rect x="230" y="300" width="60" height="22" rx="4" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.5" />
                  <text x="260" y="315" textAnchor="middle" fontSize="9" fill="#0369a1" fontWeight="bold">ENTRANCE</text>

                  {(() => {
                    const zoneLayout = [
                      { key: 'A', x: 20,  y: 50,  w: 225, h: 125 },
                      { key: 'B', x: 275, y: 50,  w: 225, h: 125 },
                      { key: 'C', x: 20,  y: 200, w: 225, h: 90  },
                      { key: 'D', x: 275, y: 200, w: 225, h: 90  },
                    ]

                    return zoneLayout.map(({ key, x, y, w, h }) => {
                      const zone = (data?.zones ?? []).find(z => z.zone_name === `Zone ${key}`)
                      if (!zone) return null
                      const pct = zone.capacity > 0 ? (zone.current_count / zone.capacity) * 100 : 0
                      const isSelected = selectedZone === zone.zone_name

                      let fill: string, stroke: string, textColor: string, badgeFill: string
                      if (pct >= 80)      { fill = '#fef2f2'; stroke = '#fca5a5'; textColor = '#dc2626'; badgeFill = '#ef4444' }
                      else if (pct >= 60) { fill = '#fefce8'; stroke = '#fde047'; textColor = '#ca8a04'; badgeFill = '#eab308' }
                      else                { fill = '#f0fdf4'; stroke = '#86efac'; textColor = '#16a34a'; badgeFill = '#22c55e' }

                      if (isSelected) stroke = '#06b6d4'

                      const cx = x + w / 2
                      const cy = y + h / 2

                      // Zone emoji
                      const emojis: Record<string, string> = { A: '⚡', B: '🌊', C: '🎠', D: '🍔' }

                      return (
                        <g key={key} style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedZone(isSelected ? 'All Zones' : zone.zone_name)}>
                          {/* Zone rectangle */}
                          <rect x={x} y={y} width={w} height={h} rx="10" ry="10"
                            fill={fill} stroke={stroke}
                            strokeWidth={isSelected ? 2.5 : 1.5} />

                          {/* Selected highlight ring */}
                          {isSelected && (
                            <rect x={x-2} y={y-2} width={w+4} height={h+4} rx="12" ry="12"
                              fill="none" stroke="#06b6d4" strokeWidth="2" strokeDasharray="5,3" opacity="0.7" />
                          )}

                          {/* Zone name */}
                          <text x={cx} y={cy - 18} textAnchor="middle" fontSize="13"
                            fontWeight="bold" fill="#1e293b">{zone.zone_name}</text>

                          {/* Emoji */}
                          <text x={cx} y={cy + 2} textAnchor="middle" fontSize="18">{emojis[key]}</text>

                          {/* Count badge */}
                          <rect x={cx - 28} y={cy + 10} width="56" height="18" rx="9"
                            fill={badgeFill} opacity="0.15" />
                          <text x={cx} y={cy + 22} textAnchor="middle" fontSize="10"
                            fontWeight="bold" fill={textColor}>
                            {zone.current_count}/{zone.capacity} · {Math.round(pct)}%
                          </text>
                        </g>
                      )
                    })
                  })()}
                </svg>

                {/* Legend */}
                <div className="flex items-center justify-center gap-6 mt-4">
                  {[
                    { color: 'bg-green-400', label: 'Normal (< 60%)' },
                    { color: 'bg-yellow-400', label: 'Busy (60–80%)' },
                    { color: 'bg-red-400',   label: 'Full (≥ 80%)' },
                  ].map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <span className={`w-3 h-3 rounded-full ${color}`} />
                      <span className="font-nunito text-xs text-gray-500">{label}</span>
                    </div>
                  ))}
                  <span className="font-nunito text-xs text-gray-400 italic">Click a zone to filter</span>
                </div>
              </div>

              {/* Zone cards */}
              <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">Zone Overview</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
                {filteredZones.map(zone => {
                  const pct = zone.capacity > 0 ? Math.round((zone.current_count / zone.capacity) * 100) : 0
                  const colors = getOccupancyColor(zone.current_count, zone.capacity)
                  const zoneVisitors = data!.visitors.filter(v => v.zone_id === zone.zone_id)

                  return (
                    <div key={zone.zone_id} className={`bg-white border ${colors.border} rounded-2xl shadow-sm overflow-hidden`}>
                      {/* Zone header */}
                      <div className={`${colors.bg} px-5 py-3 flex items-center justify-between`}>
                        <p className="font-cinzel font-bold text-gray-800">{zone.zone_name}</p>
                        <span className={`font-nunito text-sm font-bold ${colors.text}`}>
                          {zone.current_count}/{zone.capacity}
                        </span>
                      </div>

                      {/* Occupancy bar */}
                      <div className="px-5 pt-3 pb-2">
                        <div className="flex justify-between font-nunito text-xs text-gray-500 mb-1">
                          <span>Occupancy</span>
                          <span className={`font-bold ${colors.text}`}>{pct}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                          <div
                            className={`h-2.5 rounded-full transition-all ${colors.bar}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        {pct >= 80 && (
                          <p className="font-nunito text-xs text-red-500 mt-1">⚠️ Zone at capacity — alert active</p>
                        )}
                      </div>

                      {/* Visitors in zone */}
                      {showVisitors && (
                      <div className="px-5 pb-4">
                        {zoneVisitors.length === 0 ? (
                          <p className="font-nunito text-xs text-gray-400 py-2">No visitors in this zone</p>
                        ) : (
                          <div className="space-y-1.5 mt-2">
                            {zoneVisitors.map(v => (
                              <div key={v.location_id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-1.5">
                                <div>
                                  <p className="font-nunito text-xs font-semibold text-gray-800">{v.visitor_name}</p>
                                  <p className="font-nunito text-xs text-gray-400">{v.phone_number}</p>
                                </div>
                                <p className="font-nunito text-xs text-gray-500">{formatTime(v.timestamp)}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Full visitor table */}
              {showVisitors && (
              <>
              <h2 className="font-cinzel text-xl font-bold text-gray-700 mb-4">All Active Visitors</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-cyan-50 border-b border-cyan-100">
                      {['Visitor Name', 'Phone', 'Zone', 'Check-in Time', 'Status'].map(h => (
                        <th key={h} className="font-cinzel text-xs font-bold text-cyan-700 text-left px-5 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVisitors.map(v => (
                      <tr key={v.location_id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="font-nunito text-sm font-semibold text-gray-800 px-5 py-3">{v.visitor_name}</td>
                        <td className="font-nunito text-sm text-gray-600 px-5 py-3">{v.phone_number}</td>
                        <td className="font-nunito text-sm text-gray-600 px-5 py-3">{v.zone_name}</td>
                        <td className="font-nunito text-sm text-gray-600 px-5 py-3">{formatTime(v.timestamp)}</td>
                        <td className="px-5 py-3">
                          <span className="font-nunito text-xs font-bold bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full">
                            ● Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
              )}
            </>
          )}
        </>
      )}
    </AdminLayout>
  )
}
