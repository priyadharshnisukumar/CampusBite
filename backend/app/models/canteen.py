
from datetime import datetime, timezone

from app.extensions import db


class Canteen(db.Model):

    __tablename__ = "canteens"

    # Unique canteen ID
    id = db.Column(db.Integer, primary_key=True)

    owner_id = db.Column(
    db.Integer,
    db.ForeignKey("users.id"),
    unique=True,
    nullable=True
)

    # Canteen details
    name = db.Column(db.String(100), nullable=False)

    description = db.Column(db.Text, nullable=True)

    location = db.Column(db.String(200), nullable=False)

    phone = db.Column(db.String(15), nullable=True)

    # Canteen availability
    is_active = db.Column(db.Boolean, default=True, nullable=False)

    # Creation timestamp
    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<Canteen {self.name}>"
