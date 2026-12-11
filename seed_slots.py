
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from app import create_app
from app.extensions import db
from app.models import Canteen, PickupSlot

app = create_app()

with app.app_context():

    india = ZoneInfo("Asia/Kolkata")
    today = datetime.now(india).date() + timedelta(days=1)

    canteens = Canteen.query.filter_by(is_active=True).all()

    for canteen in canteens:

        for hour in [12, 13, 14, 15, 16]:

            start = datetime(
                today.year, today.month, today.day,
                hour, 0, tzinfo=india
            )

            end = start + timedelta(minutes=30)

            existing = PickupSlot.query.filter_by(
                canteen_id=canteen.id,
                start_time=start
            ).first()

            if not existing:
                slot = PickupSlot(
                    canteen_id=canteen.id,
                    start_time=start,
                    end_time=end,
                    capacity=10,
                    booked_count=0,
                    is_active=True
                )

                db.session.add(slot)

    db.session.commit()

    print("Sample pickup slots created successfully!")
