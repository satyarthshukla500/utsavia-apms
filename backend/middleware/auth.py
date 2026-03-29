from functools import wraps
from flask import request, jsonify, g
import jwt
from config import Config


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"error": "Authorization token required"}), 401

        token = auth_header.split(' ')[1]

        try:
            payload = jwt.decode(token, Config.JWT_SECRET, algorithms=['HS256'])
            g.user_id = payload.get('user_id')
            g.role = payload.get('role')
            g.designation = payload.get('designation')
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401

        return f(*args, **kwargs)

    return decorated


def require_visitor(f):
    """Requires role = 'visitor'"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if g.role != 'visitor':
            return jsonify({"error": "Access forbidden: visitor role required"}), 403
        return f(*args, **kwargs)
    return decorated


def require_admin(f):
    """Requires role = 'admin'"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if g.role != 'admin':
            return jsonify({"error": "Access forbidden: admin role required"}), 403
        return f(*args, **kwargs)
    return decorated


def require_ride_operator(f):
    """Requires role = 'staff' and designation = 'Ride Operator'"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if g.role != 'staff' or g.designation != 'Ride Operator':
            return jsonify({"error": "Access forbidden: Ride Operator role required"}), 403
        return f(*args, **kwargs)
    return decorated


def require_security_staff(f):
    """Requires role = 'staff' and designation = 'Security Staff'"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if g.role != 'staff' or g.designation != 'Security Staff':
            return jsonify({"error": "Access forbidden: Security Staff role required"}), 403
        return f(*args, **kwargs)
    return decorated


def require_staff(f):
    """Requires role = 'staff' (any designation)"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if g.role != 'staff':
            return jsonify({"error": "Access forbidden: staff role required"}), 403
        return f(*args, **kwargs)
    return decorated
