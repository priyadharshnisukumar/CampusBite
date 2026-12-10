
from datetime import datetime, timezone

from app.extensions import db


class PickupSlot(db.Model):

    __tablename__ = "pickup_slots"

    # Unique slot ID
    id = db.Column(db.Integer, primary_key=True)

    # Which canteen owns this slot
    canteen_id = db.Column(
        db.Integer,
        db.ForeignKey("canteens.id"),
        nullable=False
    )

    # Slot date and time
    start_time = db.Column(db.DateTime(timezone=True), nullable=False)

    end_time = db.Column(db.DateTime(timezone=True), nullable=False)

    # Slot capacity
    capacity = db.Column(db.Integer, nullable=False)

    booked_count = db.Column(
        db.Integer,
        nullable=False,
        default=0
    )

    # Slot availability
    is_active = db.Column(db.Boolean, default=True, nullable=False)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<PickupSlot {self.id}>"
