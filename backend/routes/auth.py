from flask import Blueprint, request, jsonify
import bcrypt
import jwt
from datetime import datetime, timedelta, timezone
from db import get_db_connection
from config import Config

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    for field in ['name', 'email', 'password', 'phone_number']:
        if not data or not data.get(field):
            return jsonify({"error": f"Missing required field: {field}"}), 400

    name = data['name']
    email = data['email']
    password = data['password']
    phone_number = data['phone_number']

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT user_id FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"error": "Email already registered"}), 409

        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        cursor.execute(
            "INSERT INTO users (name, email, password_hash, role, phone_number) VALUES (%s, %s, %s, 'visitor', %s)",
            (name, email, password_hash, phone_number)
        )
        user_id = cursor.lastrowid

        cursor.execute("INSERT INTO visitors (user_id) VALUES (%s)", (user_id,))

        conn.commit()
        return jsonify({"message": "User registered successfully"}), 201

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({"error": "Missing email or password"}), 400

    email = data['email']
    password = data['password']

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()

        if not user or not bcrypt.checkpw(password.encode('utf-8'), user['password_hash'].encode('utf-8')):
            return jsonify({"error": "Invalid credentials"}), 401

        designation = None
        if user['role'] == 'staff':
            cursor.execute("SELECT designation FROM staff WHERE user_id = %s", (user['user_id'],))
            staff_row = cursor.fetchone()
            if staff_row:
                designation = staff_row['designation']

        payload = {
            'user_id': user['user_id'],
            'role': user['role'],
            'designation': designation,
            'exp': datetime.now(timezone.utc) + timedelta(hours=24)
        }
        token = jwt.encode(payload, Config.JWT_SECRET, algorithm='HS256')

        return jsonify({"token": token, "role": user['role'], "designation": designation}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()
