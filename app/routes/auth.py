from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import User
from flask_jwt_extended import create_access_token

auth_bp = Blueprint("auth", __name__)


# STUDENT REGISTRATION
@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid request"}), 400

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone", "").strip()
    password = data.get("password", "")

    # Check required fields
    if not name or not email or not phone or not password:
        return jsonify({
            "message": "All fields are required"
        }), 400

    # Validate email format
    if "@" not in email or "." not in email:
        return jsonify({
            "message": "Invalid email address"
        }), 400

    # Validate password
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

    # Create a new student
    new_user = User(
        name=name,
        email=email,
        phone=phone,
        role="student"
    )

    # Hash the password before storing it
    new_user.set_password(password)

    try:
        db.session.add(new_user)
        db.session.commit()

        return jsonify({
            "message": "Registration successful",
            "user": {
                "id": new_user.id,
                "name": new_user.name,
                "email": new_user.email,
                "role": new_user.role
            }
        }), 201

    except Exception:
        db.session.rollback()

        return jsonify({
            "message": "Registration failed"
        }), 500


# STUDENT LOGIN
@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid request"}), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    # Find user in database
    user = User.query.filter_by(email=email).first()

    # Check password
    if not user or not user.check_password(password):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    if not user.is_active:
        return jsonify({
            "message": "Your account is inactive"
        }), 403

    if user.role != "student":
        return jsonify({
            "message": "This account cannot access the student app"
        }), 403

    # Generate JWT token
    access_token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role
        }
    }), 200