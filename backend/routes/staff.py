from flask import Blueprint, request, jsonify, g
from datetime import date
from db import get_db_connection
from middleware.auth import require_auth, require_ride_operator, require_staff, require_security_staff

staff_bp = Blueprint('staff', __name__)


@staff_bp.route('/my-ride', methods=['GET'])
@require_auth
@require_ride_operator
def my_ride():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT s.staff_id, s.zone_id, s.designation, s.shift_time,
                   r.ride_id, r.ride_name, r.status, r.capacity, r.min_height, r.duration,
                   z.zone_name
            FROM staff s
            JOIN rides r ON r.zone_id = s.zone_id
            JOIN zones z ON z.zone_id = s.zone_id
            WHERE s.user_id = %s AND s.designation = 'Ride Operator'
            LIMIT 1
        """, (g.user_id,))
        ride = cursor.fetchone()
        if not ride:
            return jsonify({"error": "No ride assigned"}), 404
        return jsonify({"ride": ride}), 200
    finally:
        cursor.close()
        conn.close()


@staff_bp.route('/slots/today', methods=['GET'])
@require_auth
@require_ride_operator
def slots_today():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        today = date.today()
        cursor.execute("""
            SELECT sl.slot_id, sl.slot_time, sl.available_seats, sl.date, sl.ride_id,
                   r.ride_name
            FROM staff s
            JOIN rides r ON r.zone_id = s.zone_id
            JOIN slots sl ON sl.ride_id = r.ride_id
            WHERE s.user_id = %s AND sl.date = %s
            ORDER BY sl.slot_time
        """, (g.user_id, today))
        slots = cursor.fetchall()
        for slot in slots:
            if slot.get('slot_time') is not None:
                td = slot['slot_time']
                if hasattr(td, 'seconds'):
                    total = int(td.total_seconds())
                    h, rem = divmod(total, 3600)
                    m, s = divmod(rem, 60)
                    slot['slot_time'] = f"{h:02d}:{m:02d}:{s:02d}"
                else:
                    slot['slot_time'] = str(td)
            if slot.get('date') is not None:
                slot['date'] = str(slot['date'])
        return jsonify({"slots": slots}), 200
    finally:
        cursor.close()
        conn.close()


@staff_bp.route('/checkin', methods=['POST'])
@require_auth
@require_ride_operator
def checkin():
    data = request.get_json()
    if not data or not data.get('booking_id'):
        return jsonify({"error": "Missing booking_id"}), 400

    booking_id = data['booking_id']
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT booking_id, status FROM bookings WHERE booking_id = %s", (booking_id,))
        booking = cursor.fetchone()
        if not booking:
            return jsonify({"error": "Booking not found"}), 404
        if booking['status'] != 'confirmed':
            return jsonify({"error": f"Cannot check in booking with status '{booking['status']}'"}), 400

        cursor.execute("UPDATE bookings SET status = 'checked-in' WHERE booking_id = %s", (booking_id,))

        # Insert live_locations record for zone occupancy tracking
        cursor.execute("""
            SELECT b.visitor_id, r.zone_id
            FROM bookings b
            JOIN slots s ON b.slot_id = s.slot_id
            JOIN rides r ON s.ride_id = r.ride_id
            WHERE b.booking_id = %s
        """, (booking_id,))
        loc_row = cursor.fetchone()
        if loc_row:
            from datetime import datetime
            cursor.execute("""
                INSERT INTO live_locations (visitor_id, zone_id, timestamp, location_status)
                VALUES (%s, %s, %s, 'active')
            """, (loc_row['visitor_id'], loc_row['zone_id'], datetime.now()))
        conn.commit()
        return jsonify({"message": "Visitor checked in successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@staff_bp.route('/zone', methods=['GET'])
@require_auth
@require_staff
def my_zone():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT s.zone_id, z.zone_name, z.capacity
            FROM staff s
            JOIN zones z ON z.zone_id = s.zone_id
            WHERE s.user_id = %s
        """, (g.user_id,))
        zone = cursor.fetchone()
        if not zone:
            return jsonify({"error": "Zone not found"}), 404

        zone_id = zone['zone_id']

        # Current occupancy from active live_locations
        cursor.execute("""
            SELECT COUNT(*) AS occupancy
            FROM live_locations
            WHERE zone_id = %s AND location_status = 'active'
        """, (zone_id,))
        occ = cursor.fetchone()
        zone['current_occupancy'] = occ['occupancy'] if occ else 0

        # Rides in this zone
        cursor.execute("""
            SELECT ride_id, ride_name, status, capacity, duration
            FROM rides WHERE zone_id = %s
        """, (zone_id,))
        zone['rides'] = cursor.fetchall()

        return jsonify({"zone": zone}), 200
    finally:
        cursor.close()
        conn.close()


@staff_bp.route('/verify-ticket', methods=['POST'])
@require_auth
@require_security_staff
def verify_ticket():
    data = request.get_json()
    if not data or not data.get('booking_id'):
        return jsonify({"error": "Missing booking_id"}), 400

    booking_id = data['booking_id']
    conn = get_db_connection()
    conn.autocommit = False
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT b.booking_id, b.status, b.num_tickets, b.visitor_id,
                   u.name AS visitor_name,
                   r.ride_name, r.zone_id,
                   s.slot_time, s.date AS slot_date
            FROM bookings b
            JOIN visitors v ON b.visitor_id = v.visitor_id
            JOIN users u ON v.user_id = u.user_id
            JOIN slots s ON b.slot_id = s.slot_id
            JOIN rides r ON s.ride_id = r.ride_id
            WHERE b.booking_id = %s
        """, (booking_id,))
        booking = cursor.fetchone()
        if not booking:
            return jsonify({"error": "Booking not found"}), 404

        # Serialize time fields
        for key in ['slot_time']:
            if booking.get(key) is not None:
                td = booking[key]
                if hasattr(td, 'seconds'):
                    total = int(td.total_seconds())
                    h, rem = divmod(total, 3600)
                    m, s = divmod(rem, 60)
                    booking[key] = f"{h:02d}:{m:02d}:{s:02d}"
                else:
                    booking[key] = str(td)
        if booking.get('slot_date') is not None:
            booking['slot_date'] = str(booking['slot_date'])

        just_checked_in = False

        # If confirmed, check in the visitor automatically
        if booking['status'] == 'confirmed':
            from datetime import datetime
            cursor.execute(
                "UPDATE bookings SET status = 'checked-in' WHERE booking_id = %s",
                (booking_id,)
            )
            # Insert live_locations only if visitor doesn't already have an active record
            cursor.execute("""
                SELECT location_id FROM live_locations
                WHERE visitor_id = %s AND location_status = 'active'
            """, (booking['visitor_id'],))
            existing = cursor.fetchone()
            if not existing:
                cursor.execute("""
                    INSERT INTO live_locations (visitor_id, zone_id, timestamp, location_status)
                    VALUES (%s, %s, %s, 'active')
                """, (booking['visitor_id'], booking['zone_id'], datetime.now()))
            booking['status'] = 'checked-in'
            just_checked_in = True
            conn.commit()

        # Count how many visitors this security staff has checked in today
        cursor.execute("""
            SELECT s.zone_id FROM staff s WHERE s.user_id = %s
        """, (g.user_id,))
        staff_row = cursor.fetchone()
        checked_in_today = 0
        if staff_row:
            from datetime import date
            cursor.execute("""
                SELECT COUNT(*) AS cnt
                FROM bookings b
                JOIN slots sl ON b.slot_id = sl.slot_id
                JOIN rides r ON sl.ride_id = r.ride_id
                WHERE r.zone_id = %s
                  AND b.status = 'checked-in'
                  AND b.booking_date = %s
            """, (staff_row['zone_id'], date.today()))
            row = cursor.fetchone()
            checked_in_today = row['cnt'] if row else 0

        # Remove internal fields before returning
        booking.pop('visitor_id', None)
        booking.pop('zone_id', None)

        return jsonify({
            "booking": booking,
            "just_checked_in": just_checked_in,
            "checked_in_today": checked_in_today
        }), 200

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@staff_bp.route('/alerts', methods=['GET'])
@require_auth
@require_security_staff
def get_alerts():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT s.zone_id, z.zone_name, z.capacity
            FROM staff s JOIN zones z ON z.zone_id = s.zone_id
            WHERE s.user_id = %s
        """, (g.user_id,))
        zone = cursor.fetchone()
        if not zone:
            return jsonify({"alerts": []}), 200

        zone_id = zone['zone_id']
        cursor.execute("""
            SELECT COUNT(*) AS current_count FROM live_locations
            WHERE zone_id = %s AND location_status = 'active'
        """, (zone_id,))
        occ = cursor.fetchone()
        current_count = occ['current_count'] if occ else 0
        capacity = zone['capacity']
        occupancy_pct = round((current_count / capacity) * 100, 1) if capacity > 0 else 0

        alerts = []
        if occupancy_pct >= 80:
            alerts.append({
                "zone_id": zone_id,
                "zone_name": zone['zone_name'],
                "occupancy_pct": occupancy_pct,
                "capacity": capacity,
                "current_count": current_count,
                "alert_type": "crowd"
            })
        return jsonify({"alerts": alerts}), 200
    finally:
        cursor.close()
        conn.close()


@staff_bp.route('/alerts', methods=['POST'])
@require_auth
@require_security_staff
def report_alert():
    data = request.get_json() or {}
    zone_id = data.get('zone_id')
    alert_type = data.get('alert_type', 'manual')
    description = data.get('description', '')
    if not zone_id:
        return jsonify({"error": "Missing zone_id"}), 400
    # Alert will be persisted by Zone Alert Service (task 22)
    return jsonify({
        "message": "Alert reported successfully",
        "alert_type": alert_type,
        "zone_id": zone_id,
        "description": description
    }), 201


@staff_bp.route('/reports', methods=['GET'])
@require_auth
@require_security_staff
def get_reports():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT DISTINCT
                   ll.location_id,
                   u.name as visitor_name,
                   z.zone_name,
                   ll.timestamp,
                   ll.location_status,
                   COALESCE(b.booking_id, 'Walk-in') as booking_id,
                   COALESCE(r.ride_name, 'Zone Entry') as ride_name
            FROM live_locations ll
            JOIN visitors v ON ll.visitor_id = v.visitor_id
            JOIN users u ON v.user_id = u.user_id
            JOIN zones z ON ll.zone_id = z.zone_id
            LEFT JOIN bookings b ON v.visitor_id = b.visitor_id AND b.booking_id = (SELECT MAX(b2.booking_id) FROM bookings b2 WHERE b2.visitor_id = v.visitor_id)
            LEFT JOIN slots s ON b.slot_id = s.slot_id
            LEFT JOIN rides r ON s.ride_id = r.ride_id
            WHERE ll.location_status = 'active'
            ORDER BY ll.timestamp DESC
        """)
        reports = cursor.fetchall()
        for r in reports:
            if r.get('timestamp'):
                r['timestamp'] = str(r['timestamp'])
        return jsonify({"reports": reports}), 200
    finally:
        cursor.close()
        conn.close()
