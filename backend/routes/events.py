"""
Events blueprint — SSE/polling endpoints for real-time alerts and location data.
Frontend polls these endpoints every 15s instead of using persistent SSE connections
(simpler, works without WebSocket infrastructure).
"""
from flask import Blueprint, jsonify
from middleware.auth import require_auth, require_admin
from services.zone_alert import get_all_zone_alerts
from services.location_tracker import get_live_location_summary, get_location_off_alerts

events_bp = Blueprint('events', __name__)


@events_bp.route('/alerts', methods=['GET'])
@require_auth
def poll_alerts():
    """
    Polling endpoint for zone alerts.
    Accessible by admin and staff (both portals poll this).
    Returns current occupancy and alert status for all zones.
    """
    alerts = get_all_zone_alerts()
    active_count = sum(1 for a in alerts if a['alert'])
    return jsonify({
        'alerts': alerts,
        'active_alert_count': active_count,
    }), 200


@events_bp.route('/locations', methods=['GET'])
@require_auth
@require_admin
def poll_locations():
    """
    Polling endpoint for live visitor location data.
    Admin-only. Returns visitor count per zone for the live map.
    """
    summary = get_live_location_summary()
    location_off_alerts = get_location_off_alerts()
    return jsonify({
        'zones': summary,
        'location_off_alerts': location_off_alerts,
    }), 200
