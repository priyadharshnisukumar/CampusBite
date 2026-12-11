
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import User, Canteen
from flask_jwt_extended import create_access_token

shopkeeper_bp = Blueprint("shopkeeper", __name__)


# SHOPKEEPER REGISTRATION
@shopkeeper_bp.route("/register", methods=["POST"])
def register_shopkeeper():

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid request"}), 400

    # Shopkeeper details
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone", "").strip()
    password = data.get("password", "")

    # Shop details
    shop_name = data.get("shop_name", "").strip()
    description = data.get("description", "").strip()
    location = data.get("location", "").strip()
    shop_phone = data.get("shop_phone", "").strip()

    # Validate required fields
    if not all([name, email, phone, password, shop_name, location]):
        return jsonify({"message": "Please fill all required fields"}), 400

    if "@" not in email or "." not in email:
        return jsonify({"message": "Invalid email address"}), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters"
        }), 400

    # Check whether email already exists
    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return jsonify({
            "message": "An account with this email already exists"
        }), 409

    # Create shopkeeper account
    new_user = User(
        name=name,
        email=email,
        phone=phone,
        role="shopkeeper"
    )

    new_user.set_password(password)

    # Create shop linked to the account
    new_canteen = Canteen(
        owner_id=new_user.id,
        name=shop_name,
        description=description or None,
        location=location,
        phone=shop_phone or phone
    )

    try:
        db.session.add(new_user)

        # Generate the user ID before linking the shop
        db.session.flush()

        new_canteen.owner_id = new_user.id

        db.session.add(new_canteen)
        db.session.commit()

        return jsonify({
            "message": "Shop registered successfully",
            "shopkeeper": {
                "id": new_user.id,
                "name": new_user.name,
                "email": new_user.email,
                "role": new_user.role
            },
            "shop": {
                "id": new_canteen.id,
                "name": new_canteen.name,
                "location": new_canteen.location
            }
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"message": "Shop registration failed"}), 500


# SHOPKEEPER LOGIN
@shopkeeper_bp.route("/login", methods=["POST"])
def login_shopkeeper():

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid request"}), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({"message": "Invalid email or password"}), 401

    if not user.is_active:
        return jsonify({"message": "Your account is inactive"}), 403

    if user.role != "shopkeeper":
        return jsonify({
            "message": "This account is not registered as a shopkeeper"
        }), 403

    shop = Canteen.query.filter_by(owner_id=user.id).first()

    if not shop or not shop.is_active:
        return jsonify({
            "message": "Shop account is unavailable"
        }), 403

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "shopkeeper": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        },
        "shop": {
            "id": shop.id,
            "name": shop.name,
            "location": shop.location
        }
    }), 200
