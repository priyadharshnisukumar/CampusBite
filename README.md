# CampusBite 🍽️

**A smarter way to order food on campus.**

CampusBite is a full-stack college canteen management platform designed to simplify food ordering, reduce waiting time, and improve canteen operations. Students can browse menus, place orders, and schedule pickup slots, while shopkeepers can manage menus and process orders through a dedicated application.

## ✨ Features

### 🎓 Student Application
- Student registration and login
- Browse available campus canteens
- View menus and food item details
- Add items to cart
- Select available pickup slots
- Place Cash on Delivery (COD) orders
- Track order status
- View previous orders

### 🏪 Shopkeeper Application
- Shopkeeper registration and login
- Dedicated shopkeeper dashboard
- Add and manage menu items
- Update item availability
- Accept or reject orders
- Update order preparation and delivery status
- View previous orders

### ⚙️ Backend
- REST API built with Flask
- PostgreSQL database integration
- User authentication and role-based access
- Order and pickup-slot management
- Shopkeeper and menu management

## 🛠️ Tech Stack

| Component | Technologies |
|---|---|
| Student App | React Native, Expo |
| Shopkeeper App | React Native, Expo |
| Backend | Python, Flask |
| Database | PostgreSQL |
| Deployment | Render |
| Database Hosting | Neon |

## 📁 Project Structure

```text
CampusBite/
├── backend/
│   ├── app/
│   ├── migrations/
│   ├── run.py
│   └── requirements.txt
├── student-app/
├── canteen-app/
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/priyadharshnisukumar/CampusBite.git
cd CampusBite
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment and install dependencies:

**Windows:**
```cmd
venv\Scripts\activate
pip install -r requirements.txt
```

Configure the required environment variables and database connection before starting the backend.

### 3. Mobile Applications

CampusBite consists of two Android applications built using React Native and Expo.

### 🎓 Student Application
Browse campus canteens, explore menus, add items to cart, schedule pickup slots, place orders, and track order status.

**[⬇️ Download Student App](https://expo.dev/accounts/priyadharshni_08/projects/student-app/builds/e32795d3-6496-4ce2-8bd1-a629217183e7)**

### 🏪 Shopkeeper Application
Manage menu items, receive and process student orders, and update order statuses through a dedicated dashboard.

**[⬇️ Download Shopkeeper App](https://expo.dev/accounts/priyadharshni_08/projects/canteen-app/builds/2ccb67ea-0b85-4431-b820-23cad5872368)**

**Installation:** Open the respective link, download the Android APK from the Expo build page, and install it on your Android device.


Configure the application API URL to point to your running backend.

## 🌐 Backend Deployment

The backend is deployed on Render.

**API Base URL:**  
https://campusbite-backend-jqo5.onrender.com

## 🎯 Project Objective

CampusBite aims to make campus food ordering more convenient by reducing physical queues, enabling scheduled pickups, and helping canteen operators manage orders efficiently.

## 👩‍💻 Developer

**Priyadharshni Sukumar**  
Full-Stack Developer | AI/ML Enthusiast

GitHub: [@priyadharshnisukumar](https://github.com/priyadharshnisukumar)

---

⭐ If you find this project interesting, consider giving the repository a star!
