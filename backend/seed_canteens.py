
from app import create_app
from app.extensions import db
from app.models import Canteen

app = create_app()

with app.app_context():

    sample_canteens = [
        Canteen(
            name="Main Canteen",
            description="Meals and daily food items",
            location="Main Block",
            phone="9876543210"
        ),
        Canteen(
            name="Food Court",
            description="Snacks, fast food and beverages",
            location="Student Activity Centre",
            phone="9876543211"
        ),
        Canteen(
            name="Juice Corner",
            description="Fresh juices and refreshments",
            location="Near Library",
            phone="9876543212"
        )
    ]

    for canteen in sample_canteens:
        existing = Canteen.query.filter_by(
            name=canteen.name
        ).first()

        if not existing:
            db.session.add(canteen)

    db.session.commit()

    print("Sample canteens added successfully!")
