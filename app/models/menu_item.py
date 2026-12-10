
from datetime import datetime, timezone

from app.extensions import db


class MenuItem(db.Model):

    __tablename__ = "menu_items"

    # Unique food item ID
    id = db.Column(db.Integer, primary_key=True)

    # Connect food item to its canteen
    canteen_id = db.Column(
        db.Integer,
        db.ForeignKey("canteens.id"),
        nullable=False
    )

    # Food details
    name = db.Column(db.String(100), nullable=False)

    description = db.Column(db.Text, nullable=True)

    price = db.Column(db.Numeric(10, 2), nullable=False)

    category = db.Column(db.String(50), nullable=False)

    image_url = db.Column(db.String(500), nullable=True)

    # Availability and preparation
    is_available = db.Column(db.Boolean, default=True, nullable=False)

    preparation_time = db.Column(db.Integer, nullable=False, default=10)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<MenuItem {self.name}>"
