
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, Canteen, Order, OrderItem, PickupSlot

from datetime import datetime
from zoneinfo import ZoneInfo


shopkeeper_orders_bp = Blueprint("shopkeeper_orders", __name__)


def get_current_shop():
    """Get the authenticated shopkeeper's active shop."""

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user or not user.is_active or user.role != "shopkeeper":
        return None, None

    shop = Canteen.query.filter_by(
        owner_id=user.id,
        is_active=True
    ).first()

    return user, shop


def format_order(order):
    """Convert an order into JSON for the shopkeeper app."""

    student = db.session.get(User, order.student_id)
    slot = db.session.get(PickupSlot, order.pickup_slot_id)

    return {
        "id": order.id,
        "student": {
            "name": student.name if student else "Unknown Student",
            "phone": student.phone if student else None
        },
        "total_amount": float(order.total_amount),
        "payment_method": order.payment_method,
        "payment_status": order.payment_status,
        "order_status": order.order_status,
        "created_at": (
            order.created_at.isoformat()
            if order.created_at else None
        ),
        "pickup_slot": {
            "id": slot.id,
            "start_time": slot.start_time.isoformat(),
            "end_time": slot.end_time.isoformat()
        } if slot else None,
        "items": [
            {
                "id": item.id,
                "name": item.item_name,
                "quantity": item.quantity,
                "unit_price": float(item.unit_price),
                "subtotal": float(item.subtotal)
            }
            for item in order.items
        ]
    }


# GET ALL ORDERS FOR THIS SHOP
@shopkeeper_orders_bp.route("/", methods=["GET"])
@jwt_required()
def get_shop_orders():

    user, shop = get_current_shop()

    if not user:
        return jsonify({"message": "Unauthorized shopkeeper"}), 403

    if not shop:
        return jsonify({"message": "No active shop found"}), 404

    orders = (
        Order.query
        .filter_by(canteen_id=shop.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    return jsonify({
        "message": "Orders retrieved successfully",
        "orders": [format_order(order) for order in orders]
    }), 200


# UPDATE ORDER STATUS
@shopkeeper_orders_bp.route("/<int:order_id>/status", methods=["PATCH"])
@jwt_required()
def update_shop_order_status(order_id):

    user, shop = get_current_shop()

    if not user:
        return jsonify({"message": "Unauthorized shopkeeper"}), 403

    if not shop:
        return jsonify({"message": "No active shop found"}), 404

    data = request.get_json(silent=True) or {}
    new_status = data.get("order_status")

    allowed_statuses = {
        "accepted",
        "rejected",
        "preparing",
        "ready",
        "completed"
    }

    if new_status not in allowed_statuses:
        return jsonify({"message": "Invalid order status"}), 400

    try:
        # Lock the order to prevent simultaneous status changes.
        order = (
            Order.query
            .filter_by(
                id=order_id,
                canteen_id=shop.id
            )
            .with_for_update()
            .first()
        )

        if not order:
            return jsonify({"message": "Order not found"}), 404

        current_status = order.order_status

        # Define valid status transitions.
        transitions = {
            "placed": ["accepted", "rejected"],
            "accepted": ["preparing"],
            "preparing": ["ready"],
            "ready": ["completed"],
            "rejected": [],
            "completed": []
        }

        if new_status not in transitions.get(current_status, []):
            return jsonify({
                "message": (
                    f"Cannot change order from "
                    f"{current_status} to {new_status}"
                )
            }), 409

        # If rejected, release the reserved pickup slot.
        if new_status == "rejected":
            slot = (
                PickupSlot.query
                .filter_by(id=order.pickup_slot_id)
                .with_for_update()
                .first()
            )

            if slot and slot.booked_count > 0:
                slot.booked_count -= 1

        order.order_status = new_status

        if new_status == "completed":
            order.completed_at = datetime.now(ZoneInfo("Asia/Kolkata"))

        db.session.commit()

        return jsonify({
            "message": f"Order {new_status} successfully",
            "order": format_order(order)
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "message": "Unable to update order status"
        }), 500
