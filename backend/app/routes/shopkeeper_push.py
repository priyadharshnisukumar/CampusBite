
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, DevicePushToken


shopkeeper_push_bp = Blueprint("shopkeeper_push", __name__)


@shopkeeper_push_bp.route("/push-token", methods=["POST"])
@jwt_required()
def register_push_token():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user or user.role != "shopkeeper" or not user.is_active:
        return jsonify({
            "message": "Unauthorized shopkeeper account."
        }), 403

    data = request.get_json(silent=True) or {}
    push_token = data.get("push_token", "").strip()

    if not push_token:
        return jsonify({
            "message": "Push token is required."
        }), 400

    if not (
        push_token.startswith("ExponentPushToken[")
        or push_token.startswith("ExpoPushToken[")
    ):
        return jsonify({
            "message": "Invalid Expo push token."
        }), 400

    try:
        existing_token = DevicePushToken.query.filter_by(
            push_token=push_token
        ).first()

        if existing_token:
            existing_token.user_id = user.id
        else:
            new_token = DevicePushToken(
                user_id=user.id,
                push_token=push_token
            )
            db.session.add(new_token)

        db.session.commit()

        return jsonify({
            "message": "Push notification device registered successfully."
        }), 200

    except Exception as error:
        db.session.rollback()
        print("Push token registration error:", error)

        return jsonify({
            "message": "Could not register notification device."
        }), 500
