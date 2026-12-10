
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, Canteen, MenuItem, PickupSlot, Order, OrderItem


orders_bp = Blueprint("orders", __name__)


@orders_bp.route("/", methods=["POST"])
@jwt_required()
def place_order():

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid request"}), 400

    canteen_id = data.get("canteen_id")
    pickup_slot_id = data.get("pickup_slot_id")
    items = data.get("items")

    if not canteen_id or not pickup_slot_id or not isinstance(items, list) or not items:
        return jsonify({"message": "Canteen, pickup slot and items are required"}), 400

    # Validate item quantities and combine duplicate item IDs.
    quantities = {}

    try:
        for item in items:
            menu_item_id = int(item["menu_item_id"])
            quantity = int(item["quantity"])

            if menu_item_id <= 0 or quantity <= 0:
                return jsonify({"message": "Invalid item or quantity"}), 400

            quantities[menu_item_id] = quantities.get(menu_item_id, 0) + quantity

    except (KeyError, TypeError, ValueError):
        return jsonify({"message": "Invalid order items"}), 400

    student_id = get_jwt_identity()

    try:
        # Check the student and canteen.
        student = db.session.get(User, int(student_id))
        canteen = db.session.get(Canteen, canteen_id)

        if not student or not student.is_active or student.role != "student":
            return jsonify({"message": "Student account is unavailable"}), 403

        if not canteen or not canteen.is_active:
            return jsonify({"message": "Canteen is unavailable"}), 404

        # Lock the selected slot to prevent simultaneous overbooking.
        slot = (
            PickupSlot.query
            .filter_by(
                id=pickup_slot_id,
                canteen_id=canteen_id,
                is_active=True
            )
            .with_for_update()
            .first()
        )

        if not slot:
            return jsonify({"message": "Pickup slot not found"}), 404

        now = datetime.now(timezone.utc)

        if slot.end_time <= now:
            return jsonify({"message": "This pickup slot has expired"}), 400

        if slot.booked_count >= slot.capacity:
            return jsonify({"message": "This pickup slot is full"}), 409

        # Fetch menu items from the database.
        menu_items = MenuItem.query.filter(
            MenuItem.id.in_(quantities.keys()),
            MenuItem.canteen_id == canteen_id,
            MenuItem.is_available.is_(True)
        ).all()

        if len(menu_items) != len(quantities):
            return jsonify({
                "message": "One or more food items are unavailable"
            }), 400

        menu_lookup = {item.id: item for item in menu_items}

        total = Decimal("0.00")
        order_items = []

        for menu_item_id, quantity in quantities.items():
            menu_item = menu_lookup[menu_item_id]

            unit_price = Decimal(str(menu_item.price))
            item_subtotal = unit_price * quantity

            total += item_subtotal

            order_items.append(
                OrderItem(
                    menu_item_id=menu_item.id,
                    item_name=menu_item.name,
                    quantity=quantity,
                    unit_price=unit_price,
                    subtotal=item_subtotal
                )
            )

        # Create the COD order.
        new_order = Order(
            student_id=student.id,
            canteen_id=canteen.id,
            pickup_slot_id=slot.id,
            total_amount=total,
            payment_method="COD",
            payment_status="pending",
            order_status="placed"
        )

        new_order.items = order_items

        slot.booked_count += 1

        db.session.add(new_order)
        db.session.commit()

        return jsonify({
            "message": "COD order placed successfully",
            "order": {
                "id": new_order.id,
                "canteen": canteen.name,
                "total_amount": float(new_order.total_amount),
                "payment_method": new_order.payment_method,
                "payment_status": new_order.payment_status,
                "order_status": new_order.order_status,
                "pickup_slot": {
                    "id": slot.id,
                    "start_time": slot.start_time.isoformat(),
                    "end_time": slot.end_time.isoformat()
                },
                "items": [
                    {
                        "name": item.item_name,
                        "quantity": item.quantity,
                        "unit_price": float(item.unit_price),
                        "subtotal": float(item.subtotal)
                    }
                    for item in new_order.items
                ]
            }
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"message": "Unable to place order"}), 500


@orders_bp.route("/my-orders", methods=["GET"])
@jwt_required()
def get_my_orders():

    student_id = get_jwt_identity()

    student = db.session.get(User, int(student_id))

    if not student or student.role != "student":
        return jsonify({"message": "Student account not found"}), 403

    orders = (
        Order.query
        .filter_by(student_id=student.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    order_list = []

    for order in orders:

        canteen = db.session.get(Canteen, order.canteen_id)
        slot = db.session.get(PickupSlot, order.pickup_slot_id)

        order_list.append({
            "id": order.id,

            "canteen": canteen.name if canteen else "Unknown Canteen",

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
                    "name": item.item_name,
                    "quantity": item.quantity,
                    "unit_price": float(item.unit_price),
                    "subtotal": float(item.subtotal)
                }
                for item in order.items
            ]
        })

    return jsonify({
        "message": "Orders retrieved successfully",
        "orders": order_list
    }), 200
