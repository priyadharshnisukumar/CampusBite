
from flask import Blueprint, jsonify
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo
from flask import request
from app.models import PickupSlot
from app.models import Canteen, MenuItem

canteens_bp = Blueprint("canteens", __name__)


@canteens_bp.route("/", methods=["GET"])
def get_canteens():

    canteens = Canteen.query.filter(
    Canteen.is_active.is_(True),
    Canteen.owner_id.isnot(None)
).all()

    canteen_list = []

    for canteen in canteens:
        canteen_list.append({
            "id": canteen.id,
            "name": canteen.name,
            "description": canteen.description,
            "location": canteen.location,
            "phone": canteen.phone
        })

    return jsonify({
        "message": "Canteens retrieved successfully",
        "canteens": canteen_list
    }), 200


@canteens_bp.route("/<int:canteen_id>/menu", methods=["GET"])
def get_canteen_menu(canteen_id):

    canteen = Canteen.query.filter_by(
        id=canteen_id,
        is_active=True
    ).first()

    if not canteen:
        return jsonify({
            "message": "Canteen not found or unavailable"
        }), 404

    menu_items = MenuItem.query.filter_by(
        canteen_id=canteen_id,
        is_available=True
    ).order_by(MenuItem.category.asc(), MenuItem.name.asc()).all()

    items = []

    for item in menu_items:
        items.append({
            "id": item.id,
            "name": item.name,
            "description": item.description,
            "price": float(item.price),
            "category": item.category,
            "image_url": item.image_url,
            "preparation_time": item.preparation_time
        })

    return jsonify({
        "message": "Menu retrieved successfully",
        "canteen": {
            "id": canteen.id,
            "name": canteen.name
        },
        "menu": items
    }), 200

@canteens_bp.route("/<int:canteen_id>/slots", methods=["GET"])
def get_pickup_slots(canteen_id):

    from zoneinfo import ZoneInfo

    india = ZoneInfo("Asia/Kolkata")

    canteen = Canteen.query.filter_by(
        id=canteen_id,
        is_active=True
    ).first()

    if not canteen:
        return jsonify({"message": "Canteen not found"}), 404

    # Get the current time in India.
    now = datetime.now(india)

    # Fetch all active, future slots with available capacity.
    slots = PickupSlot.query.filter(
        PickupSlot.canteen_id == canteen_id,
        PickupSlot.is_active.is_(True),
        PickupSlot.start_time >= now,
        PickupSlot.booked_count < PickupSlot.capacity
    ).order_by(PickupSlot.start_time.asc()).all()

    slot_list = []

    for slot in slots:
        slot_list.append({
            "id": slot.id,
            "start_time": slot.start_time.isoformat(),
            "end_time": slot.end_time.isoformat(),
            "capacity": slot.capacity,
            "remaining_capacity": slot.capacity - slot.booked_count
        })

    return jsonify({
        "message": "Available pickup slots retrieved",
        "slots": slot_list
    }), 200
