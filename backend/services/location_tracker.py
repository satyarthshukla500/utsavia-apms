"""
Location Tracker Service
Records visitor zone locations and monitors for location-off events.
- Visitors with location_status='active' are tracked every 30s via PUT /api/visitor/location
- When a visitor disables location, location_status is set to 'off' and an alert is triggered
- If location_status='off' for > 10 minutes, the alert is escalated
"""
from datetime import datetime, timedelta
from db import get_db_connection


def get_live_location_summary() -> list:
    """
    Returns visitor count per zone for the admin live map.
    Only counts visitors with the most recent location_status = 'active'.
    """
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                   COUNT(ll.location_id) AS visitor_count
            FROM zones z
            LEFT JOIN live_locations ll
                ON ll.zone_id = z.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
            ORDER BY z.zone_id
        """)
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()


def get_location_off_alerts() -> list:
    """
    Returns visitors whose location_status has been 'off'.
    Escalates if off for > 10 minutes.
    """
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT ll.visitor_id, ll.zone_id, ll.timestamp, ll.location_status,
                   u.name AS visitor_name
            FROM live_locations ll
            JOIN visitors v ON ll.visitor_id = v.visitor_id
            JOIN users u ON v.user_id = u.user_id
            WHERE ll.location_status = 'off'
            ORDER BY ll.timestamp DESC
        """)
        rows = cursor.fetchall()
        alerts = []
        now = datetime.now()
        for row in rows:
            ts = row['timestamp']
            if isinstance(ts, str):
                ts = datetime.fromisoformat(ts)
            minutes_off = (now - ts).total_seconds() / 60
            alerts.append({
                'visitor_id': row['visitor_id'],
                'visitor_name': row['visitor_name'],
                'zone_id': row['zone_id'],
                'last_seen': str(ts),
                'minutes_off': round(minutes_off, 1),
                'escalated': minutes_off > 10,
                'alert_type': 'location_off_escalated' if minutes_off > 10 else 'location_off',
            })
        return alerts
    finally:
        cursor.close()
        conn.close()


def record_location(visitor_id: int, zone_id: int, status: str) -> None:
    """
    Insert a new live_location record for a visitor.
    Called by PUT /api/visitor/location.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO live_locations (visitor_id, zone_id, timestamp, location_status)
            VALUES (%s, %s, NOW(), %s)
        """, (visitor_id, zone_id, status))
        conn.commit()
    finally:
        cursor.close()
        conn.close()
