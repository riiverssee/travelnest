# TravelNest

A full-stack travel booking platform developed using Django REST Framework and React. The application enables users to browse travel destinations, book tour packages, complete secure online payments, and manage bookings. It also provides an administrative dashboard for managing users, destinations, hotels, packages, bookings, payments, and customer enquiries.

---

## Features

### Customer Module

- User registration with email OTP verification
- JWT-based authentication
- Login and logout functionality
- Password reset via email
- Browse travel destinations and packages
- Search and filter packages
- View package details with image gallery
- Day-wise itinerary display
- Online booking system
- Razorpay payment integration
- Booking history
- User profile management
- Contact travel agency

### Administrator Module

- Dashboard with booking and revenue statistics
- User management
- Location management
- Hotel management
- Travel package management
- Multiple package image upload
- Package itinerary management
- Booking management
- Payment records
- Contact message management

---

# Technology Stack

## Backend

- Python 3.11
- Django 5
- Django REST Framework
- PostgreSQL
- Simple JWT Authentication
- Razorpay API
- Gmail SMTP

## Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts

---

# Project Structure

```
travel/
│
├── accounts/
├── booking/
├── contact/
├── hotel/
├── location/
├── travelpackage/
├── travel/
├── travel-frontend/
├── manage.py
├── requirements.txt
├── README.md
├── .gitignore
└── .env.example
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/travelnest.git

cd travel
```

---

## Backend Setup

Create a virtual environment.

```bash
python -m venv env
```

Activate it.

Windows

```bash
env\Scripts\activate
```

Install dependencies.

```bash
pip install -r requirements.txt
```

Run database migrations.

```bash
python manage.py migrate
```

Create an administrator account.

```bash
python manage.py createsuperuser
```

Start the Django development server.

```bash
python manage.py runserver
```

Backend URL

```
http://127.0.0.1:8000
```

---

## Frontend Setup

```bash
cd travel-frontend

npm install

npm run dev
```

Frontend URL

```
http://localhost:5173
```

---

# Environment Variables

Create a `.env` file using `.env.example`.

Example:

```env
SECRET_KEY=

DEBUG=True

DB_NAME=

DB_USER=

DB_PASSWORD=

DB_HOST=127.0.0.1

DB_PORT=5432

EMAIL_HOST_USER=

EMAIL_HOST_PASSWORD=

RAZORPAY_KEY_ID=

RAZORPAY_KEY_SECRET=

FRONTEND_URL=http://localhost:5173
```

---

# API Overview

## Authentication

```
POST /api/accounts/signup/
POST /api/accounts/login/
POST /api/accounts/logout/
POST /api/accounts/sendotp/
POST /api/accounts/verifyotp/
POST /api/accounts/forgot-password/
POST /api/accounts/reset-password/
GET  /api/accounts/profile/update/
PUT  /api/accounts/profile/update/
```

---

## Travel Packages

```
GET /api/package/package-list/
GET /api/package/package-detail/<id>/
GET /api/package/package-featured/
GET /api/package/package-filter/
```

---

## Booking

```
POST /api/booking/book/
GET /api/booking/
DELETE /api/booking/<id>/cancel/
```

---

## Payment

```
POST /api/booking/payment-create/
POST /api/booking/payment-verify/
```

---

## Contact

```
POST /api/contact/send/
```

---

# Security

- JWT Authentication
- Refresh Token Support
- Token Blacklisting
- Email OTP Verification
- Password Reset via Email
- Role-Based Access Control
- Razorpay Signature Verification
- Environment Variable Configuration

---

# Screenshots

Include screenshots demonstrating:

- Home Page
- Package Listing
- Package Details
- Booking Page
- User Dashboard
- Admin Dashboard
- Package Management
- Hotel Management
- Location Management

---

# Future Enhancements

- Google Authentication
- User Reviews and Ratings
- Wishlist
- AI-Based Travel Recommendations
- Coupon Management
- Live Chat Support
- Multi-language Support

---

# Author

**Riya Gaud**

Backend Developer

- Django
- Django REST Framework
- React
- PostgreSQL

GitHub: https://github.com/riiverssee
