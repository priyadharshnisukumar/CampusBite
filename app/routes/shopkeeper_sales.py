
from datetime import datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, Canteen, Order


shopkeeper_sales_bp = Blueprint("shopkeeper_sales", __name__)


@shopkeeper_sales_bp.route("/sales/today", methods=["GET"])
@jwt_required()
def get_today_sales():

    try:
        # Identify the logged-in shopkeeper
        user_id = get_jwt_identity()
        user = db.session.get(User, int(user_id))

        if not user or user.role != "shopkeeper" or not user.is_active:
            return jsonify({
                "message": "Unauthorized shopkeeper account."
            }), 403

        # Find this shopkeeper's active canteen
        shop = Canteen.query.filter_by(
            owner_id=user.id,
            is_active=True
        ).first()

        if not shop:
            return jsonify({
                "message": "No active canteen found."
            }), 404

        # Get today's date boundaries in Indian Standard Time
        ist = ZoneInfo("Asia/Kolkata")

        now_ist = datetime.now(ist)

        start_ist = now_ist.replace(
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )

        end_ist = start_ist + timedelta(days=1)

        # Fetch orders completed today for this canteen
        completed_orders = Order.query.filter(
            Order.canteen_id == shop.id,
            Order.order_status == "completed",
            Order.completed_at >= start_ist,
            Order.completed_at < end_ist
        ).all()

        # Calculate completed order count and revenue
        completed_count = len(completed_orders)

        total_revenue = sum(
            (Decimal(str(order.total_amount)) for order in completed_orders),
            Decimal("0.00")
        )

        return jsonify({
            "completed_orders": completed_count,
            "today_revenue": float(total_revenue)
        }), 200

    except Exception as error:
        db.session.rollback()
        print("Today's sales error:", error)

        return jsonify({
            "message": "Unable to fetch today's sales."
        }), 500
