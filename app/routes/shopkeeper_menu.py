
from decimal import Decimal, InvalidOperation

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, Canteen, MenuItem, OrderItem


shopkeeper_menu_bp = Blueprint("shopkeeper_menu", __name__)


# Find the shop belonging to the logged-in shopkeeper
def get_current_shop():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user or user.role != "shopkeeper" or not user.is_active:
        return None

    shop = Canteen.query.filter_by(owner_id=user.id).first()

    if not shop or not shop.is_active:
        return None

    return shop


# Format menu item data for API responses
def format_menu_item(item):

    return {
        "id": item.id,
        "canteen_id": item.canteen_id,
        "name": item.name,
        "description": item.description,
        "price": float(item.price),
        "category": item.category,
        "image_url": item.image_url,
        "is_available": item.is_available,
        "preparation_time": item.preparation_time
    }


# GET ALL MENU ITEMS
@shopkeeper_menu_bp.route("/", methods=["GET"])
@jwt_required()
def get_shop_menu():

    shop = get_current_shop()

    if not shop:
        return jsonify({"message": "Shopkeeper account not found"}), 403

    items = MenuItem.query.filter_by(
        canteen_id=shop.id
    ).order_by(MenuItem.id.desc()).all()

    return jsonify({
        "message": "Menu retrieved successfully",
        "menu": [format_menu_item(item) for item in items]
    }), 200


# ADD A NEW MENU ITEM
@shopkeeper_menu_bp.route("/", methods=["POST"])
@jwt_required()
def add_menu_item():

    shop = get_current_shop()

    if not shop:
        return jsonify({"message": "Shopkeeper account not found"}), 403

    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    description = data.get("description", "").strip()
    category = data.get("category", "").strip()
    image_url = data.get("image_url", "").strip()

    if not name or not category or data.get("price") is None:
        return jsonify({
            "message": "Name, category and price are required"
        }), 400

    try:
        price = Decimal(str(data.get("price")))

        if not price.is_finite() or price <= 0:
            raise ValueError()

    except (InvalidOperation, ValueError, TypeError):
        return jsonify({"message": "Enter a valid positive price"}), 400

    try:
        preparation_time = int(data.get("preparation_time", 10))

        if preparation_time < 1:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "message": "Preparation time must be at least 1 minute"
        }), 400

    new_item = MenuItem(
        canteen_id=shop.id,
        name=name,
        description=description or None,
        price=price,
        category=category,
        image_url=image_url or None,
        preparation_time=preparation_time,
        is_available=True
    )

    try:
        db.session.add(new_item)
        db.session.commit()

        return jsonify({
            "message": "Menu item added successfully",
            "item": format_menu_item(new_item)
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"message": "Unable to add menu item"}), 500


# EDIT A MENU ITEM
@shopkeeper_menu_bp.route("/<int:item_id>", methods=["PATCH"])
@jwt_required()
def update_menu_item(item_id):

    shop = get_current_shop()

    if not shop:
        return jsonify({"message": "Shopkeeper account not found"}), 403

    item = MenuItem.query.filter_by(
        id=item_id,
        canteen_id=shop.id
    ).first()

    if not item:
        return jsonify({"message": "Menu item not found"}), 404

    data = request.get_json(silent=True) or {}

    if "name" in data:
        name = data["name"].strip()
        if not name:
            return jsonify({"message": "Item name cannot be empty"}), 400
        item.name = name

    if "description" in data:
        item.description = data["description"].strip() or None

    if "category" in data:
        category = data["category"].strip()
        if not category:
            return jsonify({"message": "Category cannot be empty"}), 400
        item.category = category

    if "price" in data:
        try:
            price = Decimal(str(data["price"]))
            if not price.is_finite() or price <= 0:
                raise ValueError()
            item.price = price
        except (InvalidOperation, ValueError, TypeError):
            return jsonify({"message": "Enter a valid positive price"}), 400

    if "preparation_time" in data:
        try:
            preparation_time = int(data["preparation_time"])
            if preparation_time < 1:
                raise ValueError()
            item.preparation_time = preparation_time
        except (ValueError, TypeError):
            return jsonify({
                "message": "Preparation time must be at least 1 minute"
            }), 400

    if "image_url" in data:
        item.image_url = data["image_url"].strip() or None

    if "is_available" in data:
        if not isinstance(data["is_available"], bool):
            return jsonify({
                "message": "Availability must be true or false"
            }), 400
        item.is_available = data["is_available"]

    try:
        db.session.commit()

        return jsonify({
            "message": "Menu item updated successfully",
            "item": format_menu_item(item)
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({"message": "Unable to update menu item"}), 500


# DELETE A MENU ITEM

# DELETE A MENU ITEM
@shopkeeper_menu_bp.route("/<int:item_id>", methods=["DELETE"])
@jwt_required()
def delete_menu_item(item_id):

    shop = get_current_shop()

    if not shop:
        return jsonify({"message": "Shopkeeper account not found"}), 403

    item = MenuItem.query.filter_by(
        id=item_id,
        canteen_id=shop.id
    ).first()

    if not item:
        return jsonify({"message": "Menu item not found"}), 404

    try:
        # Preserve items referenced by previous orders
        previous_order = OrderItem.query.filter_by(
            menu_item_id=item.id
        ).first()

        if previous_order:
            item.is_available = False
            message = "Item removed from menu and preserved in order history"
        else:
            db.session.delete(item)
            message = "Menu item deleted successfully"

        db.session.commit()

        return jsonify({"message": message}), 200

    except Exception:
        db.session.rollback()
        return jsonify({"message": "Unable to delete menu item"}), 500
