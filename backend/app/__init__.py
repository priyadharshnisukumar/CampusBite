
from flask import Flask, jsonify

from app.config import Config
from app.extensions import db, migrate, jwt, socketio, cors
from app.models import User, DevicePushToken
from app.routes.auth import auth_bp
from app.routes.shopkeeper_push import shopkeeper_push_bp
from app.routes.canteens import canteens_bp
from app.routes.orders import orders_bp
from app.routes.shopkeeper_sales import shopkeeper_sales_bp
from app.routes.shopkeeper import shopkeeper_bp
from app.routes.shopkeeper_menu import shopkeeper_menu_bp
from app.routes.shopkeeper_orders import shopkeeper_orders_bp
from app.routes.shopkeeper_slots import shopkeeper_slots_bp

def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(app)

    socketio.init_app(app, cors_allowed_origins="*")

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(canteens_bp, url_prefix="/api/canteens")
    app.register_blueprint(orders_bp, url_prefix="/api/orders")
    app.register_blueprint(shopkeeper_bp, url_prefix="/api/shopkeeper")
    app.register_blueprint(
    shopkeeper_menu_bp,
    url_prefix="/api/shopkeeper/menu"
)
    app.register_blueprint(
    shopkeeper_orders_bp,
    url_prefix="/api/shopkeeper/orders"
)
    app.register_blueprint(
    shopkeeper_sales_bp,
    url_prefix="/api/shopkeeper"
)
    app.register_blueprint(
    shopkeeper_slots_bp,
    url_prefix="/api/shopkeeper/slots"
)
    app.register_blueprint(
    shopkeeper_push_bp,
    url_prefix="/api/shopkeeper"
)
    # Test route
    @app.route("/")
    def home():
        return jsonify({
            "message": "Welcome to CampusBite API!",
            "status": "Running"
        })

    @app.route("/health")
    def health():
        return jsonify({
            "status": "healthy"
        })

    return app
