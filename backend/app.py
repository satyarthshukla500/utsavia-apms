from flask import Flask
from flask_cors import CORS
from config import Config
from routes.auth import auth_bp
from routes.visitor import visitor_bp
from routes.staff import staff_bp
from routes.admin import admin_bp
from routes.events import events_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS for Vite dev server
    CORS(app, origins=["http://localhost:5173"])

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(visitor_bp, url_prefix="/api/visitor")
    app.register_blueprint(staff_bp, url_prefix="/api/staff")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(events_bp, url_prefix="/api/events")

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=Config.DEBUG)
