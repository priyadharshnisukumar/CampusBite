
from datetime import datetime, timezone
from app.extensions import db


class DevicePushToken(db.Model):
    __tablename__ = "device_push_tokens"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    push_token = db.Column(
        db.String(255),
        unique=True,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    user = db.relationship("User", backref="device_push_tokens")

    def __repr__(self):
        return f"<DevicePushToken {self.id}>"
