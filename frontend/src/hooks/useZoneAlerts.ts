import { useState, useEffect } from 'react'
import api from '../lib/api'

export interface ZoneAlert {
  zone_id: number
  zone_name: string
  capacity: number
  current_count: number
  occupancy_pct: number
}

export function useZoneAlerts() {
  const [alerts, setAlerts] = useState<ZoneAlert[]>([])

  useEffect(() => {
    const fetchAlerts = () => {
      api.get('/visitor/zone-alerts')
        .then(r => setAlerts(r.data.alerts))
        .catch(() => {}) // silently fail — non-critical
    }

    fetchAlerts()
    const interval = setInterval(fetchAlerts, 30000)
    return () => clearInterval(interval)
  }, [])

  return alerts
}
