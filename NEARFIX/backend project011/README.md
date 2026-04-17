# NEAR FIX – Backend API Documentation

A full REST API backend for the **NEAR FIX** home services platform, built with **Node.js**, **Express**, and **SQLite**.

---

## 📁 Project Structure

```
nearfix-backend/
├── server.js                  ← Main entry point
├── package.json
├── .env.example               ← Copy to .env and fill values
├── .gitignore
│
├── config/
│   └── database.js            ← SQLite connection & table initialization
│
├── controllers/
│   ├── authController.js      ← Register, Login, Profile
│   ├── bookingController.js   ← Booking CRUD + Stats
│   ├── serviceController.js   ← Services CRUD
│   ├── contactController.js   ← Contact Form + Reviews
│   └── adminController.js     ← Dashboard + User Management
│
├── routes/
│   ├── authRoutes.js
│   ├── bookingRoutes.js
│   ├── serviceRoutes.js
│   ├── contactRoutes.js
│   └── adminRoutes.js
│
├── middleware/
│   ├── auth.js                ← JWT authentication + role authorization
│   ├── errorHandler.js        ← Global error + 404 handler
│   └── validate.js            ← express-validator result handler
│
├── utils/
│   ├── helpers.js             ← Shared utility functions
│   └── emailService.js        ← Nodemailer email templates
│
├── data/                      ← SQLite DB file (auto-created)
└── uploads/                   ← Uploaded files (auto-created)
```

---

## ⚙️ Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your actual values
```

### 3. Start the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:5000**

---

## 🗄️ Database Schema

### Tables
| Table      | Description                              |
|------------|------------------------------------------|
| `users`    | Customers, professionals, admins         |
| `services` | Service types (Electrician, Plumber …)   |
| `bookings` | Service booking records                  |
| `contacts` | Contact form submissions                 |
| `reviews`  | Customer reviews (with moderation)       |

### User Roles
| Role           | Access Level                                       |
|----------------|----------------------------------------------------|
| `customer`     | Register, login, book services, view own bookings  |
| `professional` | View assigned bookings                             |
| `admin`        | Full access to all data and management features    |

---

## 🔐 Authentication

All protected routes require a **Bearer JWT token** in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens are returned on `/api/auth/login` and `/api/auth/register`.

---

## 📡 API Endpoints

### Base URL: `http://localhost:5000/api`

---

### 🔑 Auth Routes — `/api/auth`

| Method | Endpoint               | Auth     | Description              |
|--------|------------------------|----------|--------------------------|
| POST   | `/register`            | Public   | Create new account       |
| POST   | `/login`               | Public   | Login and get token      |
| GET    | `/me`                  | Required | Get current user profile |
| PUT    | `/me`                  | Required | Update name/phone        |
| PUT    | `/change-password`     | Required | Change password          |

#### POST `/api/auth/register`
```json
{
  "name": "Rahul Kapoor",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "password": "securepassword"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "token": "eyJhbGc...",
  "user": { "id": 1, "name": "Rahul Kapoor", "email": "rahul@example.com", "role": "customer" }
}
```

#### POST `/api/auth/login`
```json
{
  "email": "rahul@example.com",
  "password": "securepassword"
}
```

---

### 📅 Booking Routes — `/api/bookings`

| Method | Endpoint             | Auth         | Description                     |
|--------|----------------------|--------------|---------------------------------|
| POST   | `/`                  | Optional     | Create new booking (public)     |
| GET    | `/my`                | Customer     | Get my bookings                 |
| GET    | `/stats`             | Admin        | Dashboard booking statistics    |
| GET    | `/`                  | Admin        | Get all bookings (paginated)    |
| GET    | `/:id`               | Auth         | Get single booking              |
| PATCH  | `/:id/status`        | Admin        | Update booking status           |
| DELETE | `/:id`               | Auth         | Cancel booking                  |

#### POST `/api/bookings` — Create Booking
```json
{
  "name": "Rahul Kapoor",
  "phone": "9876543210",
  "email": "rahul@example.com",
  "address": "12, MG Road, Jaipur",
  "service": "electrician",
  "booking_date": "2025-06-15",
  "booking_time": "10:00",
  "message": "Need a fan installed in bedroom"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Booking created successfully. We will confirm within 30 minutes.",
  "booking": {
    "id": 1,
    "booking_ref": "NF-ABC123-DEF456",
    "service_name": "Electrician",
    "booking_date": "2025-06-15",
    "booking_time": "10:00",
    "status": "pending"
  }
}
```

#### PATCH `/api/bookings/:id/status` — Update Status (Admin)
```json
{
  "status": "confirmed",
  "assigned_to": 5,
  "amount": 499,
  "notes": "Professional Mohan assigned"
}
```

**Valid status values:** `pending` → `confirmed` → `in_progress` → `completed` / `cancelled`

#### GET `/api/bookings?page=1&limit=10&status=pending`
Query params: `page`, `limit`, `status`, `service`

---

### 🔧 Service Routes — `/api/services`

| Method | Endpoint   | Auth    | Description                    |
|--------|------------|---------|--------------------------------|
| GET    | `/`        | Public  | Get all active services        |
| GET    | `/:id`     | Public  | Get service by ID or slug      |
| POST   | `/`        | Admin   | Create new service             |
| PUT    | `/:id`     | Admin   | Update service                 |
| DELETE | `/:id`     | Admin   | Deactivate service (soft)      |

#### GET `/api/services` Response:
```json
{
  "success": true,
  "count": 6,
  "services": [
    {
      "id": 1,
      "name": "Electrician",
      "slug": "electrician",
      "description": "Licensed electricians for wiring...",
      "icon": "fa-bolt",
      "base_price": 299,
      "price_unit": "visit",
      "is_active": 1
    }
  ]
}
```

#### POST `/api/services` — Create Service (Admin)
```json
{
  "name": "CCTV Installation",
  "slug": "cctv",
  "description": "Professional CCTV setup and configuration",
  "icon": "fa-camera",
  "base_price": 999,
  "price_unit": "visit"
}
```

---

### 📩 Contact Routes — `/api/contact`

| Method | Endpoint                      | Auth      | Description                  |
|--------|-------------------------------|-----------|------------------------------|
| POST   | `/`                           | Public    | Submit contact form          |
| GET    | `/`                           | Admin     | Get all messages             |
| PATCH  | `/:id/status`                 | Admin     | Update message status        |
| GET    | `/reviews`                    | Public    | Get approved reviews         |
| POST   | `/reviews`                    | Auth      | Submit a review              |
| GET    | `/reviews/all`                | Admin     | All reviews (moderation)     |
| PATCH  | `/reviews/:id/moderate`       | Admin     | Approve / reject review      |
| DELETE | `/reviews/:id`                | Admin     | Delete review                |

#### POST `/api/contact` — Contact Form
```json
{
  "name": "Rahul Kapoor",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "subject": "feedback",
  "message": "The electrician was very professional and fixed the issue quickly."
}
```

#### POST `/api/contact/reviews` — Submit Review (Authenticated)
```json
{
  "booking_id": 3,
  "rating": 5,
  "review_text": "Excellent service! The plumber arrived on time and fixed the leak quickly.",
  "city": "Jaipur, Rajasthan"
}
```

#### PATCH `/api/contact/reviews/:id/moderate` — Moderate Review (Admin)
```json
{ "is_approved": true }
```

---

### 🛡️ Admin Routes — `/api/admin`

> All admin routes require `Authorization: Bearer <admin_token>`

| Method | Endpoint               | Description                          |
|--------|------------------------|--------------------------------------|
| GET    | `/dashboard`           | Full dashboard statistics            |
| GET    | `/users`               | All users (paginated)                |
| GET    | `/users/:id`           | Single user details                  |
| POST   | `/users`               | Create professional/admin            |
| PATCH  | `/users/:id/toggle`    | Activate / deactivate user           |
| PATCH  | `/users/:id/role`      | Change user role                     |

#### GET `/api/admin/dashboard` Response:
```json
{
  "success": true,
  "dashboard": {
    "bookings": {
      "total": 250,
      "pending": 12,
      "confirmed": 8,
      "in_progress": 5,
      "completed": 220,
      "cancelled": 5,
      "revenue": 84500.00
    },
    "users": {
      "total": 185,
      "customers": 170,
      "professionals": 14,
      "admins": 1
    },
    "contacts": { "total": 40, "unread": 7 },
    "reviews":  { "total": 65, "pending_approval": 3 },
    "recent_bookings": [...],
    "monthly_stats": [...]
  }
}
```

#### GET `/api/admin/users?page=1&limit=10&role=professional&search=rahul`

#### POST `/api/admin/users` — Create Staff User
```json
{
  "name": "Mohan Singh",
  "email": "mohan@nearfix.in",
  "phone": "9876500001",
  "password": "professional123",
  "role": "professional"
}
```

---

### 🩺 Health Check — `/api/health`

```json
{
  "success": true,
  "status": "OK",
  "service": "NEAR FIX API",
  "version": "1.0.0",
  "time": "2025-06-01T10:30:00.000Z",
  "env": "development"
}
```

---

## ❌ Error Response Format

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": [
    { "field": "email", "message": "Valid email is required." }
  ]
}
```

### HTTP Status Codes Used

| Code | Meaning                       |
|------|-------------------------------|
| 200  | OK – Request successful       |
| 201  | Created – Resource created    |
| 400  | Bad Request – Invalid data    |
| 401  | Unauthorized – No/bad token   |
| 403  | Forbidden – Insufficient role |
| 404  | Not Found                     |
| 409  | Conflict – Already exists     |
| 422  | Validation Error              |
| 500  | Internal Server Error         |

---

## 📧 Email Notifications

The backend automatically sends emails for:

| Event                   | Recipient        |
|-------------------------|------------------|
| New booking created     | Customer + Admin |
| Booking status updated  | Customer         |
| Contact form submitted  | Admin            |

Configure SMTP in `.env`. Works with Gmail, Outlook, or any SMTP provider.

> **Gmail tip:** Use an [App Password](https://myaccount.google.com/apppasswords) instead of your main password.

---

## 🔗 Connecting the Frontend

Update your frontend HTML forms to call the API instead of submitting statically.

### Booking Form (`book.html`) — Example
```javascript
const submitBtn = document.querySelector('#bookingForm button[type=submit]');
document.getElementById('bookingForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    name:         document.getElementById('name').value,
    phone:        document.getElementById('phone').value,
    email:        document.getElementById('email').value,
    address:      document.getElementById('address').value,
    service:      document.getElementById('service').value,
    booking_date: document.getElementById('bookDate').value,
    booking_time: document.getElementById('bookTime').value,
    message:      document.getElementById('message').value
  };
  try {
    const res = await fetch('http://localhost:5000/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (result.success) {
      // Show success message
      document.querySelector('.form-fields').style.display = 'none';
      document.querySelector('.form-success').style.display = 'block';
    }
  } catch (err) {
    console.error('Booking error:', err);
  }
});
```

### Contact Form (`contact.html`) — Example
```javascript
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    name:    document.getElementById('cName').value,
    email:   document.getElementById('cEmail').value,
    phone:   document.getElementById('cPhone').value,
    subject: document.getElementById('cSubject').value,
    message: document.getElementById('cMessage').value
  };
  const res = await fetch('http://localhost:5000/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  if (result.success) { /* show success */ }
});
```

---

## 🧪 Testing with cURL / Postman

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test1234"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test1234"}'
```

### Create Booking (public)
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Rahul","phone":"9876543210","email":"rahul@example.com",
    "address":"12 MG Road Jaipur","service":"electrician",
    "booking_date":"2025-12-01","booking_time":"10:00"
  }'
```

### Get All Services
```bash
curl http://localhost:5000/api/services
```

---

## 🚀 Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a process manager like **PM2**:
   ```bash
   npm install -g pm2
   pm2 start server.js --name nearfix-api
   pm2 save
   ```
3. Put **Nginx** as a reverse proxy in front of port 5000
4. Enable HTTPS with **Let's Encrypt / Certbot**
5. Set strong `JWT_SECRET` (32+ random characters)

---

## 📦 Tech Stack

| Layer        | Technology               |
|--------------|--------------------------|
| Runtime      | Node.js v18+             |
| Framework    | Express.js 4             |
| Database     | SQLite3 (via sqlite3 npm)|
| Auth         | JWT (jsonwebtoken)       |
| Passwords    | bcryptjs                 |
| Validation   | express-validator        |
| Email        | Nodemailer               |
| Logging      | Morgan                   |
| CORS         | cors                     |
| Uploads      | Multer                   |

---

*Built with ❤️ for NEAR FIX — India's Trusted Home Services Platform*
