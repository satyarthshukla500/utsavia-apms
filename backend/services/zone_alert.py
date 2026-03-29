"""
Zone Alert Service
Monitors zone occupancy and triggers alerts when a zone reaches >= 80% capacity.
Called after each check-in and location update.
"""
from db import get_db_connection


def check_zone_occupancy(zone_id: int) -> dict:
    """
    Calculate occupancy for a zone and trigger/resolve alerts accordingly.
    Returns a dict with zone info and whether an alert is active.
    """
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Get zone capacity
        cursor.execute("SELECT zone_id, zone_name, capacity FROM zones WHERE zone_id = %s", (zone_id,))
        zone = cursor.fetchone()
        if not zone:
            return {}

        # Count active visitors in zone
        cursor.execute("""
            SELECT COUNT(*) AS current_count
            FROM live_locations
            WHERE zone_id = %s AND location_status = 'active'
        """, (zone_id,))
        row = cursor.fetchone()
        current_count = row['current_count'] if row else 0
        capacity = zone['capacity']
        occupancy_pct = round((current_count / capacity) * 100, 1) if capacity > 0 else 0

        alert_active = occupancy_pct >= 80

        return {
            'zone_id': zone_id,
            'zone_name': zone['zone_name'],
            'capacity': capacity,
            'current_count': current_count,
            'occupancy_pct': occupancy_pct,
            'alert': alert_active,
            'alert_type': 'crowd' if alert_active else None,
        }
    finally:
        cursor.close()
        conn.close()


def get_all_zone_alerts() -> list:
    """
    Return occupancy data and alert status for all zones.
    Used by the SSE/polling endpoint.
    """
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                   COUNT(ll.location_id) AS current_count
            FROM zones z
            LEFT JOIN live_locations ll
                ON ll.zone_id = z.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
        """)
        zones = cursor.fetchall()
        result = []
        for z in zones:
            occ_pct = round((z['current_count'] / z['capacity']) * 100, 1) if z['capacity'] > 0 else 0
            result.append({
                'zone_id': z['zone_id'],
                'zone_name': z['zone_name'],
                'capacity': z['capacity'],
                'current_count': z['current_count'],
                'occupancy_pct': occ_pct,
                'alert': occ_pct >= 80,
                'alert_type': 'crowd' if occ_pct >= 80 else None,
            })
        return result
    finally:
        cursor.close()
        conn.close()
