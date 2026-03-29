from flask import Blueprint, request, jsonify, g
from datetime import date
import bcrypt
from db import get_db_connection
from middleware.auth import require_auth, require_admin

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/dashboard', methods=['GET'])
@require_auth
@require_admin
def dashboard():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        today = date.today()

        cursor.execute("SELECT COUNT(*) AS total FROM users WHERE role = 'visitor'")
        total_visitors = cursor.fetchone()['total']

        cursor.execute("SELECT COUNT(*) AS total FROM bookings WHERE booking_date = %s", (today,))
        bookings_today = cursor.fetchone()['total']

        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                   COUNT(ll.location_id) AS current_count
            FROM zones z
            LEFT JOIN live_locations ll ON ll.zone_id = z.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
        """)
        zones = cursor.fetchall()
        for z in zones:
            z['occupancy_pct'] = round((z['current_count'] / z['capacity']) * 100, 1) if z['capacity'] > 0 else 0

        active_alerts = sum(1 for z in zones if z['occupancy_pct'] >= 80)

        return jsonify({
            "total_visitors": total_visitors,
            "bookings_today": bookings_today,
            "zone_summaries": zones,
            "active_alerts": active_alerts
        }), 200
    finally:
        cursor.close()
        conn.close()


# --- Rides CRUD ---

@admin_bp.route('/rides', methods=['GET'])
@require_auth
@require_admin
def list_rides():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT r.*, z.zone_name FROM rides r JOIN zones z ON r.zone_id = z.zone_id
        """)
        return jsonify({"rides": cursor.fetchall()}), 200
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/rides', methods=['POST'])
@require_auth
@require_admin
def create_ride():
    data = request.get_json() or {}
    for field in ['ride_name', 'capacity', 'zone_id', 'duration']:
        if not data.get(field):
            return jsonify({"error": f"Missing required field: {field}"}), 400
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            INSERT INTO rides (ride_name, min_height, capacity, status, zone_id, duration)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (data['ride_name'], data.get('min_height'), data['capacity'],
              data.get('status', 'active'), data['zone_id'], data['duration']))
        conn.commit()
        return jsonify({"message": "Ride created", "ride_id": cursor.lastrowid}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/rides/<int:ride_id>', methods=['PUT'])
@require_auth
@require_admin
def update_ride(ride_id):
    data = request.get_json() or {}
    fields = ['ride_name', 'min_height', 'capacity', 'status', 'zone_id', 'duration']
    updates = [f"{f} = %s" for f in fields if data.get(f) is not None]
    values = [data[f] for f in fields if data.get(f) is not None]
    if not updates:
        return jsonify({"error": "No fields to update"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        values.append(ride_id)
        cursor.execute(f"UPDATE rides SET {', '.join(updates)} WHERE ride_id = %s", values)
        conn.commit()
        return jsonify({"message": "Ride updated"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/rides/<int:ride_id>', methods=['DELETE'])
@require_auth
@require_admin
def delete_ride(ride_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM rides WHERE ride_id = %s", (ride_id,))
        conn.commit()
        return jsonify({"message": "Ride deleted"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# --- Staff CRUD ---

@admin_bp.route('/staff', methods=['GET'])
@require_auth
@require_admin
def list_staff():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT s.*, u.name, u.email, z.zone_name
            FROM staff s
            JOIN users u ON s.user_id = u.user_id
            JOIN zones z ON s.zone_id = z.zone_id
        """)
        return jsonify({"staff": cursor.fetchall()}), 200
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/staff', methods=['POST'])
@require_auth
@require_admin
def create_staff():
    data = request.get_json() or {}
    for field in ['name', 'email', 'password', 'phone_number', 'designation', 'zone_id']:
        if not data.get(field):
            return jsonify({"error": f"Missing required field: {field}"}), 400
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT user_id FROM users WHERE email = %s", (data['email'],))
        if cursor.fetchone():
            return jsonify({"error": "Email already registered"}), 409
        password_hash = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        cursor.execute("""
            INSERT INTO users (name, email, password_hash, role, phone_number)
            VALUES (%s, %s, %s, 'staff', %s)
        """, (data['name'], data['email'], password_hash, data['phone_number']))
        user_id = cursor.lastrowid
        cursor.execute("""
            INSERT INTO staff (user_id, designation, shift_time, zone_id, phone_number)
            VALUES (%s, %s, %s, %s, %s)
        """, (user_id, data['designation'], data.get('shift_time'), data['zone_id'], data.get('phone_number')))
        conn.commit()
        return jsonify({"message": "Staff created", "staff_id": cursor.lastrowid}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/staff/<int:staff_id>', methods=['PUT'])
@require_auth
@require_admin
def update_staff(staff_id):
    data = request.get_json() or {}
    fields = ['designation', 'shift_time', 'zone_id', 'phone_number']
    updates = [f"{f} = %s" for f in fields if data.get(f) is not None]
    values = [data[f] for f in fields if data.get(f) is not None]
    if not updates:
        return jsonify({"error": "No fields to update"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        values.append(staff_id)
        cursor.execute(f"UPDATE staff SET {', '.join(updates)} WHERE staff_id = %s", values)
        conn.commit()
        return jsonify({"message": "Staff updated"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/staff/<int:staff_id>', methods=['DELETE'])
@require_auth
@require_admin
def delete_staff(staff_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM staff WHERE staff_id = %s", (staff_id,))
        conn.commit()
        return jsonify({"message": "Staff deleted"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# --- Visitors ---

@admin_bp.route('/visitors', methods=['GET'])
@require_auth
@require_admin
def list_visitors():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT v.*, u.name, u.email, u.phone_number
            FROM visitors v JOIN users u ON v.user_id = u.user_id
        """)
        visitors = cursor.fetchall()
        for vis in visitors:
            if vis.get('date_of_birth'):
                vis['date_of_birth'] = str(vis['date_of_birth'])
        return jsonify({"visitors": visitors}), 200
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/visitors/<int:visitor_id>', methods=['PUT'])
@require_auth
@require_admin
def update_visitor(visitor_id):
    data = request.get_json() or {}
    fields = ['age', 'contact_number', 'address', 'date_of_birth']
    updates = [f"{f} = %s" for f in fields if data.get(f) is not None]
    values = [data[f] for f in fields if data.get(f) is not None]
    if not updates:
        return jsonify({"error": "No fields to update"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        values.append(visitor_id)
        cursor.execute(f"UPDATE visitors SET {', '.join(updates)} WHERE visitor_id = %s", values)
        conn.commit()
        return jsonify({"message": "Visitor updated"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/visitors/<int:visitor_id>', methods=['DELETE'])
@require_auth
@require_admin
def delete_visitor(visitor_id):
    conn = get_db_connection()
    conn.autocommit = False
    cursor = conn.cursor(dictionary=True)
    try:
        # Get user_id before deleting
        cursor.execute("SELECT user_id FROM visitors WHERE visitor_id = %s", (visitor_id,))
        row = cursor.fetchone()
        if not row:
            return jsonify({"error": "Visitor not found"}), 404
        user_id = row['user_id']

        # Delete in FK dependency order
        cursor.execute("""
            DELETE p FROM payments p
            JOIN bills b ON p.bill_id = b.bill_id
            JOIN bookings bk ON b.booking_id = bk.booking_id
            WHERE bk.visitor_id = %s
        """, (visitor_id,))
        cursor.execute("""
            DELETE b FROM bills b
            JOIN bookings bk ON b.booking_id = bk.booking_id
            WHERE bk.visitor_id = %s
        """, (visitor_id,))
        cursor.execute("DELETE FROM bookings WHERE visitor_id = %s", (visitor_id,))
        cursor.execute("DELETE FROM live_locations WHERE visitor_id = %s", (visitor_id,))
        cursor.execute("DELETE FROM visitors WHERE visitor_id = %s", (visitor_id,))
        cursor.execute("DELETE FROM users WHERE user_id = %s", (user_id,))

        # Verify deletion was successful
        cursor.execute("SELECT COUNT(*) AS cnt FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()
        if result['cnt'] != 0:
            conn.rollback()
            return jsonify({"error": "Deletion verification failed: user record still exists"}), 500

        conn.commit()
        return jsonify({"message": "Visitor deleted"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# Module-level settings store (in production, use a DB table)
_park_settings = {
    "operating_hours": "09:00 - 21:00",
    "alert_threshold_pct": 80,
    "ticket_price_inr": 500
}


# --- Bookings ---

@admin_bp.route('/bookings', methods=['GET'])
@require_auth
@require_admin
def list_bookings():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = """
            SELECT b.booking_id, b.booking_date, b.booking_time, b.status, b.num_tickets,
                   u.name AS visitor_name, r.ride_name,
                   bl.amount, bl.payment_status
            FROM bookings b
            JOIN visitors v ON b.visitor_id = v.visitor_id
            JOIN users u ON v.user_id = u.user_id
            JOIN slots s ON b.slot_id = s.slot_id
            JOIN rides r ON s.ride_id = r.ride_id
            LEFT JOIN bills bl ON bl.booking_id = b.booking_id
            WHERE 1=1
        """
        params = []
        date_filter = request.args.get('date')
        status_filter = request.args.get('status')
        if date_filter:
            query += " AND b.booking_date = %s"
            params.append(date_filter)
        if status_filter:
            query += " AND b.status = %s"
            params.append(status_filter)
        query += " ORDER BY b.booking_date DESC"
        cursor.execute(query, params)
        bookings = cursor.fetchall()
        for bk in bookings:
            for key in ['booking_date']:
                if bk.get(key):
                    bk[key] = str(bk[key])
            for key in ['booking_time']:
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


@admin_bp.route('/bookings/<int:booking_id>', methods=['PUT'])
@require_auth
@require_admin
def update_booking(booking_id):
    data = request.get_json() or {}
    status = data.get('status')
    if not status:
        return jsonify({"error": "Missing status"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE bookings SET status = %s WHERE booking_id = %s", (status, booking_id))
        conn.commit()
        return jsonify({"message": "Booking updated"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# --- Billing ---

@admin_bp.route('/billing', methods=['GET'])
@require_auth
@require_admin
def list_billing():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT bl.bill_id, bl.booking_id, bl.amount, bl.payment_status, bl.bill_date,
                   p.payment_id, p.payment_date, p.payment_type, p.amount AS payment_amount,
                   p.transaction_id
            FROM bills bl
            LEFT JOIN payments p ON p.bill_id = bl.bill_id
            ORDER BY bl.bill_date DESC
        """)
        bills = cursor.fetchall()
        for b in bills:
            if b.get('bill_date'):
                b['bill_date'] = str(b['bill_date'])
            if b.get('payment_date'):
                b['payment_date'] = str(b['payment_date'])
            if b.get('amount') is not None:
                b['amount'] = float(b['amount'])
            if b.get('payment_amount') is not None:
                b['payment_amount'] = float(b['payment_amount'])
        return jsonify({"bills": bills}), 200
    finally:
        cursor.close()
        conn.close()


@admin_bp.route('/billing/<int:bill_id>', methods=['PUT'])
@require_auth
@require_admin
def update_billing(bill_id):
    data = request.get_json() or {}
    payment_status = data.get('payment_status')
    if not payment_status:
        return jsonify({"error": "Missing payment_status"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE bills SET payment_status = %s WHERE bill_id = %s", (payment_status, bill_id))
        conn.commit()
        return jsonify({"message": "Bill updated"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# --- Reports ---

@admin_bp.route('/reports', methods=['GET'])
@require_auth
@require_admin
def get_reports():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT booking_date, COUNT(*) AS count
            FROM bookings
            WHERE booking_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY booking_date ORDER BY booking_date
        """)
        bookings_per_day = cursor.fetchall()
        for b in bookings_per_day:
            if b.get('booking_date'):
                b['booking_date'] = str(b['booking_date'])

        cursor.execute("""
            SELECT COALESCE(SUM(amount), 0) AS total FROM bills
        """)
        total_revenue = float(cursor.fetchone()['total'])

        cursor.execute("""
            SELECT r.ride_name, COUNT(b.booking_id) AS booking_count
            FROM bookings b
            JOIN slots s ON b.slot_id = s.slot_id
            JOIN rides r ON s.ride_id = r.ride_id
            GROUP BY r.ride_name ORDER BY booking_count DESC
        """)
        ride_popularity = cursor.fetchall()

        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                   COUNT(ll.location_id) AS current_count
            FROM zones z
            LEFT JOIN live_locations ll ON ll.zone_id = z.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
        """)
        zones = cursor.fetchall()
        for z in zones:
            z['occupancy_pct'] = round((z['current_count'] / z['capacity']) * 100, 1) if z['capacity'] > 0 else 0

        return jsonify({
            "bookings_per_day": bookings_per_day,
            "total_revenue_inr": total_revenue,
            "ride_popularity": ride_popularity,
            "zone_occupancy_trends": zones
        }), 200
    finally:
        cursor.close()
        conn.close()


# --- Alerts ---

@admin_bp.route('/alerts', methods=['GET'])
@require_auth
@require_admin
def get_alerts():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                   COUNT(ll.location_id) AS current_count
            FROM zones z
            LEFT JOIN live_locations ll ON ll.zone_id = z.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
        """)
        zones = cursor.fetchall()
        alerts = []
        for z in zones:
            occ_pct = round((z['current_count'] / z['capacity']) * 100, 1) if z['capacity'] > 0 else 0
            alerts.append({
                "zone_id": z['zone_id'],
                "zone_name": z['zone_name'],
                "capacity": z['capacity'],
                "current_count": z['current_count'],
                "occupancy_pct": occ_pct,
                "alert": occ_pct >= 80,
                "alert_type": "crowd" if occ_pct >= 80 else None
            })
        return jsonify({"alerts": alerts}), 200
    finally:
        cursor.close()
        conn.close()


# --- Settings ---

@admin_bp.route('/settings', methods=['GET'])
@require_auth
@require_admin
def get_settings():
    return jsonify({"settings": _park_settings}), 200


@admin_bp.route('/settings', methods=['PUT'])
@require_auth
@require_admin
def update_settings():
    data = request.get_json() or {}
    for key in ['operating_hours', 'alert_threshold_pct', 'ticket_price_inr']:
        if key in data:
            _park_settings[key] = data[key]
    return jsonify({"message": "Settings updated", "settings": _park_settings}), 200


# --- Live Map ---

@admin_bp.route('/live-map', methods=['GET'])
@require_auth
@require_admin
def live_map():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Get all active visitors currently in the park with their zone
        cursor.execute("""
            SELECT ll.location_id,
                   ll.visitor_id,
                   ll.zone_id,
                   ll.timestamp,
                   ll.location_status,
                   z.zone_name,
                   z.capacity,
                   u.name as visitor_name,
                   u.phone_number
            FROM live_locations ll
            JOIN zones z ON ll.zone_id = z.zone_id
            JOIN visitors v ON ll.visitor_id = v.visitor_id
            JOIN users u ON v.user_id = u.user_id
            WHERE ll.location_status = 'active'
            ORDER BY ll.timestamp DESC
        """)
        visitors = cursor.fetchall()
        # Convert timestamps to strings
        for row in visitors:
            if row['timestamp']:
                row['timestamp'] = str(row['timestamp'])

        # Get zone summary counts
        cursor.execute("""
            SELECT z.zone_id, z.zone_name, z.capacity,
                   COUNT(ll.location_id) as current_count
            FROM zones z
            LEFT JOIN live_locations ll ON z.zone_id = ll.zone_id AND ll.location_status = 'active'
            GROUP BY z.zone_id, z.zone_name, z.capacity
        """)
        zones = cursor.fetchall()

        return jsonify({'visitors': visitors, 'zones': zones}), 200
    finally:
        cursor.close()
        conn.close()
