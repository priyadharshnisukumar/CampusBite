
from datetime import datetime
from zoneinfo import ZoneInfo

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, Canteen, PickupSlot


shopkeeper_slots_bp = Blueprint("shopkeeper_slots", __name__)

INDIA = ZoneInfo("Asia/Kolkata")


def get_current_shop():
    """Get the active canteen owned by the logged-in shopkeeper."""

    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user or user.role != "shopkeeper" or not user.is_active:
        return None, (jsonify({"message": "Unauthorized shopkeeper"}), 403)

    shop = Canteen.query.filter_by(
        owner_id=user.id,
        is_active=True
    ).first()

    if not shop:
        return None, (jsonify({"message": "No active shop found"}), 404)

    return shop, None


def format_slot(slot):
    return {
        "id": slot.id,
        "start_time": slot.start_time.isoformat(),
        "end_time": slot.end_time.isoformat(),
        "capacity": slot.capacity,
        "booked_count": slot.booked_count,
        "remaining_capacity": slot.capacity - slot.booked_count,
        "is_active": slot.is_active
    }


def parse_india_datetime(value):
    """Interpret timezone-naive input as IST; normalize aware input to IST."""

    parsed = datetime.fromisoformat(value)

    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=INDIA)

    return parsed.astimezone(INDIA)


# CREATE A PICKUP SLOT
@shopkeeper_slots_bp.route("/", methods=["POST"])
@jwt_required()
def create_pickup_slot():

    shop, error = get_current_shop()

    if error:
        return error

    data = request.get_json() or {}

    start_value = data.get("start_time")
    end_value = data.get("end_time")
    capacity = data.get("capacity")

    if not start_value or not end_value or capacity is None:
        return jsonify({
            "message": "Start time, end time and capacity are required"
        }), 400

    try:
        start_time = parse_india_datetime(start_value)
        end_time = parse_india_datetime(end_value)
        capacity = int(capacity)
    except (ValueError, TypeError):
        return jsonify({
            "message": "Invalid date, time or capacity"
        }), 400

    now = datetime.now(INDIA)

    if start_time <= now:
        return jsonify({
            "message": "Pickup slot must be in the future"
        }), 400

    if end_time <= start_time:
        return jsonify({
            "message": "End time must be after start time"
        }), 400

    if capacity <= 0 or capacity > 500:
        return jsonify({
            "message": "Capacity must be between 1 and 500"
        }), 400

    # Prevent overlapping slots for the same canteen.
    overlapping_slot = PickupSlot.query.filter(
        PickupSlot.canteen_id == shop.id,
        PickupSlot.start_time < end_time,
        PickupSlot.end_time > start_time
    ).first()

    if overlapping_slot:
        return jsonify({
            "message": "This time overlaps with an existing pickup slot"
        }), 409

    slot = PickupSlot(
        canteen_id=shop.id,
        start_time=start_time,
        end_time=end_time,
        capacity=capacity,
        booked_count=0,
        is_active=True
    )

    db.session.add(slot)
    db.session.commit()

    return jsonify({
        "message": "Pickup slot created successfully",
        "slot": format_slot(slot)
    }), 201


# VIEW THIS SHOP'S PICKUP SLOTS
@shopkeeper_slots_bp.route("/", methods=["GET"])
@jwt_required()
def get_shop_pickup_slots():

    shop, error = get_current_shop()

    if error:
        return error

    slots = PickupSlot.query.filter_by(
        canteen_id=shop.id
    ).order_by(PickupSlot.start_time.asc()).all()

    return jsonify({
        "message": "Pickup slots retrieved successfully",
        "slots": [format_slot(slot) for slot in slots]
    }), 200


# ACTIVATE OR DEACTIVATE A PICKUP SLOT
@shopkeeper_slots_bp.route("/<int:slot_id>", methods=["PATCH"])
@jwt_required()
def update_pickup_slot(slot_id):

    shop, error = get_current_shop()

    if error:
        return error

    slot = PickupSlot.query.filter_by(
        id=slot_id,
        canteen_id=shop.id
    ).first()

    if not slot:
        return jsonify({
            "message": "Pickup slot not found"
        }), 404

    data = request.get_json() or {}
    is_active = data.get("is_active")

    if not isinstance(is_active, bool):
        return jsonify({
            "message": "is_active must be true or false"
        }), 400

    if is_active and slot.start_time <= datetime.now(INDIA):
        return jsonify({
            "message": "A past pickup slot cannot be activated"
        }), 400

    if not is_active and slot.booked_count > 0:
        return jsonify({
            "message": "This slot has bookings and cannot be deactivated"
        }), 409

    slot.is_active = is_active
    db.session.commit()

    return jsonify({
        "message": "Pickup slot updated successfully",
        "slot": format_slot(slot)
    }), 200
