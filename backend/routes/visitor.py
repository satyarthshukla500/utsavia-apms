from flask import Blueprint, request, jsonify, g
from datetime import date, datetime
from db import get_db_connection
from middleware.auth import require_auth, require_visitor

visitor_bp = Blueprint('visitor', __name__)


@visitor_bp.route('/rides', methods=['GET'])
def get_rides():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT r.ride_id, r.ride_name, r.min_height, r.capacity, r.status, r.duration,
                   r.zone_id, z.zone_name
            FROM rides r
            JOIN zones z ON r.zone_id = z.zone_id
        """)
        rides = cursor.fetchall()
        return jsonify({"rides": rides}), 200
    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/rides/<int:ride_id>/slots', methods=['GET'])
def get_ride_slots(ride_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        today = date.today().isoformat()
        cursor.execute("""
            SELECT slot_id, ride_id, slot_time, available_seats, date
            FROM slots
            WHERE ride_id = %s AND date >= %s AND available_seats > 0
            ORDER BY date, slot_time
        """, (ride_id, today))
        slots = cursor.fetchall()
        # Convert time/date objects to strings for JSON serialization
        for slot in slots:
            if slot.get('slot_time') is not None:
                # MySQL returns TIME as timedelta — convert to HH:MM:SS string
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


@visitor_bp.route('/bookings', methods=['POST'])
@require_auth
@require_visitor
def create_booking():
    data = request.get_json()
    if not data or not data.get('slot_id') or not data.get('num_tickets'):
        return jsonify({"error": "Missing slot_id or num_tickets"}), 400

    slot_id = data['slot_id']
    num_tickets = int(data['num_tickets'])

    conn = get_db_connection()
    conn.autocommit = False
    cursor = conn.cursor(dictionary=True)

    try:
        # Get visitor_id from user_id
        cursor.execute("SELECT visitor_id FROM visitors WHERE user_id = %s", (g.user_id,))
        visitor_row = cursor.fetchone()
        if not visitor_row:
            return jsonify({"error": "Visitor profile not found"}), 404
        visitor_id = visitor_row['visitor_id']

        # Check available seats (with row lock)
        cursor.execute("SELECT available_seats FROM slots WHERE slot_id = %s FOR UPDATE", (slot_id,))
        slot = cursor.fetchone()
        if not slot:
            return jsonify({"error": "Slot not found"}), 404
        if num_tickets > slot['available_seats']:
            conn.rollback()
            return jsonify({"error": "Not enough available seats"}), 400

        today = date.today()
        now = datetime.now().time()

        # Create booking
        cursor.execute("""
            INSERT INTO bookings (visitor_id, slot_id, booking_date, booking_time, status, num_tickets)
            VALUES (%s, %s, %s, %s, 'confirmed', %s)
        """, (visitor_id, slot_id, today, now, num_tickets))
        booking_id = cursor.lastrowid

        # Decrement available seats
        cursor.execute("""
            UPDATE slots SET available_seats = available_seats - %s WHERE slot_id = %s
        """, (num_tickets, slot_id))

        # Create bill (base price ₹500 per ticket)
        amount = num_tickets * 500.00
        cursor.execute("""
            INSERT INTO bills (booking_id, amount, payment_status, bill_date)
            VALUES (%s, %s, 'pending', %s)
        """, (booking_id, amount, today))
        bill_id = cursor.lastrowid

        conn.commit()
        return jsonify({
            "message": "Booking confirmed",
            "booking_id": booking_id,
            "bill_id": bill_id,
            "amount": amount
        }), 201

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/bookings/<int:booking_id>/cancel', methods=['PUT'])
@require_auth
@require_visitor
def cancel_booking(booking_id):
    conn = get_db_connection()
    conn.autocommit = False
    cursor = conn.cursor(dictionary=True)

    try:
        # Get visitor_id
        cursor.execute("SELECT visitor_id FROM visitors WHERE user_id = %s", (g.user_id,))
        visitor_row = cursor.fetchone()
        if not visitor_row:
            return jsonify({"error": "Visitor profile not found"}), 404
        visitor_id = visitor_row['visitor_id']

        # Get booking with lock
        cursor.execute("""
            SELECT booking_id, visitor_id, slot_id, status, num_tickets
            FROM bookings WHERE booking_id = %s FOR UPDATE
        """, (booking_id,))
        booking = cursor.fetchone()

        if not booking:
            return jsonify({"error": "Booking not found"}), 404
        if booking['visitor_id'] != visitor_id:
            return jsonify({"error": "Access forbidden"}), 403
        if booking['status'] != 'confirmed':
            return jsonify({"error": f"Cannot cancel booking with status '{booking['status']}'"}), 400

        # Cancel booking
        cursor.execute("UPDATE bookings SET status = 'cancelled' WHERE booking_id = %s", (booking_id,))

        # Restore seats
        cursor.execute("""
            UPDATE slots SET available_seats = available_seats + %s WHERE slot_id = %s
        """, (booking['num_tickets'], booking['slot_id']))

        conn.commit()
        return jsonify({"message": "Booking cancelled successfully"}), 200

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/bookings', methods=['GET'])
@require_auth
@require_visitor
def get_bookings():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT visitor_id FROM visitors WHERE user_id = %s", (g.user_id,))
        visitor_row = cursor.fetchone()
        if not visitor_row:
            return jsonify({"error": "Visitor profile not found"}), 404
        visitor_id = visitor_row['visitor_id']

        cursor.execute("""
            SELECT b.booking_id, b.slot_id, b.booking_date, b.booking_time, b.status, b.num_tickets,
                   s.slot_time, s.date AS slot_date, r.ride_name,
                   bl.amount, bl.payment_status
            FROM bookings b
            JOIN slots s ON b.slot_id = s.slot_id
            JOIN rides r ON s.ride_id = r.ride_id
            LEFT JOIN bills bl ON bl.booking_id = b.booking_id
            WHERE b.visitor_id = %s
            ORDER BY b.booking_date DESC
        """, (visitor_id,))
        bookings = cursor.fetchall()
        for bk in bookings:
            for key in ['booking_date', 'slot_date']:
                if bk.get(key):
                    bk[key] = str(bk[key])
            for key in ['booking_time', 'slot_time']:
                if bk.get(key) is not None:
                    td = bk[key]
                    if hasattr(td, 'seconds'):
                        total = int(td.total_seconds())
                        h, rem = divmod(total, 3600)
                        m, s = divmod(rem, 60)
                        bk[key] = f"{h:02d}:{m:02d}:{s:02d}"
                    else:
                        bk[key] = str(td)
            if bk.get('amount') is not None:
                bk['amount'] = float(bk['amount'])
        return jsonify({"bookings": bookings}), 200
    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/profile', methods=['GET'])
@require_auth
@require_visitor
def get_profile():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT u.name, u.email, u.phone_number,
                   v.visitor_id, v.age, v.contact_number, v.address, v.date_of_birth
            FROM users u
            JOIN visitors v ON v.user_id = u.user_id
            WHERE u.user_id = %s
        """, (g.user_id,))
        profile = cursor.fetchone()
        if not profile:
            return jsonify({"error": "Profile not found"}), 404
        if profile.get('date_of_birth'):
            profile['date_of_birth'] = str(profile['date_of_birth'])
        return jsonify({"profile": profile}), 200
    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/profile', methods=['PUT'])
@require_auth
@require_visitor
def update_profile():
    data = request.get_json() or {}
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        if data.get('name') or data.get('phone_number'):
            updates = []
            values = []
            if data.get('name'):
                updates.append("name = %s")
                values.append(data['name'])
            if data.get('phone_number'):
                updates.append("phone_number = %s")
                values.append(data['phone_number'])
            values.append(g.user_id)
            cursor.execute(f"UPDATE users SET {', '.join(updates)} WHERE user_id = %s", values)

        visitor_updates = []
        visitor_values = []
        for field in ['age', 'contact_number', 'address', 'date_of_birth']:
            if data.get(field) is not None:
                visitor_updates.append(f"{field} = %s")
                visitor_values.append(data[field])
        if visitor_updates:
            visitor_values.append(g.user_id)
            cursor.execute(
                f"UPDATE visitors SET {', '.join(visitor_updates)} WHERE user_id = %s",
                visitor_values
            )

        conn.commit()
        return jsonify({"message": "Profile updated successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/location', methods=['PUT'])
@require_auth
@require_visitor
def update_location():
    data = request.get_json() or {}
    location_status = data.get('location_status')
    if location_status not in ('active', 'off'):
        return jsonify({"error": "location_status must be 'active' or 'off'"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT visitor_id FROM visitors WHERE user_id = %s", (g.user_id,))
        visitor_row = cursor.fetchone()
        if not visitor_row:
            return jsonify({"error": "Visitor profile not found"}), 404
        visitor_id = visitor_row['visitor_id']

        # Use zone_id=1 as default; in production this would come from the visitor's current zone
        zone_id = data.get('zone_id', 1)
        cursor.execute("""
            INSERT INTO live_locations (visitor_id, zone_id, timestamp, location_status)
            VALUES (%s, %s, NOW(), %s)
        """, (visitor_id, zone_id, location_status))
        conn.commit()
        return jsonify({"message": "Location status updated"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@visitor_bp.route('/zone-alerts', methods=['GET'])
def get_zone_alerts():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                COUNT(ll.location_id) as current_count,
                ROUND(COUNT(ll.location_id)/z.capacity*100, 1) as occupancy_pct
            FROM zones z
            LEFT JOIN live_locations ll ON z.zone_id = ll.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
            HAVING occupancy_pct >= 80
        """)
        alerts = cursor.fetchall()
        for alert in alerts:
            if alert.get('occupancy_pct') is not None:
                alert['occupancy_pct'] = float(alert['occupancy_pct'])
        return jsonify({'alerts': alerts}), 200
    finally:
        cursor.close()
        conn.close()
