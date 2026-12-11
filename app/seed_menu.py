
from app import create_app
from app.extensions import db
from app.models import Canteen, MenuItem

app = create_app()

with app.app_context():

    sample_menu = {
        "Main Canteen": [
            ("Veg Meals", "South Indian full meals", 80, "Meals", 15),
            ("Curd Rice", "Fresh curd rice", 40, "Rice", 5),
            ("Masala Dosa", "Crispy dosa with potato masala", 50, "Tiffin", 10),
        ],

        "Food Court": [
            ("Veg Burger", "Burger with fresh vegetables", 70, "Fast Food", 10),
            ("French Fries", "Crispy salted fries", 60, "Snacks", 8),
            ("Veg Sandwich", "Grilled vegetable sandwich", 55, "Snacks", 10),
        ],

        "Juice Corner": [
            ("Fresh Lime Juice", "Refreshing lime juice", 30, "Juices", 3),
            ("Watermelon Juice", "Fresh watermelon juice", 45, "Juices", 5),
            ("Mango Milkshake", "Creamy mango milkshake", 60, "Milkshakes", 5),
        ]
    }

    for canteen_name, foods in sample_menu.items():

        canteen = Canteen.query.filter_by(
            name=canteen_name
        ).first()

        if not canteen:
            print(f"Canteen not found: {canteen_name}")
            continue

        for name, description, price, category, prep_time in foods:

            existing = MenuItem.query.filter_by(
                canteen_id=canteen.id,
                name=name
            ).first()

            if not existing:
                item = MenuItem(
                    canteen_id=canteen.id,
                    name=name,
                    description=description,
                    price=price,
                    category=category,
                    preparation_time=prep_time,
                    is_available=True
                )

                db.session.add(item)

    db.session.commit()

    print("Sample menu items added successfully!")
