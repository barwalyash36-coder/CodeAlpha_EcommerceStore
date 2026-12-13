# ATELIER // CodeAlpha E-commerce Store

A full-stack MERN (MongoDB, Express.js, React + Vite, Node.js) e-commerce web application built for the **CodeAlpha Full Stack Development Internship**.

Designed with an **Editorial Commerce × Modern Brutalism × Selective Glassmorphism** visual system, pairing an asymmetric storefront with transactional MongoDB Atlas order processing, server-side stock enforcement, and role-based administration.

---

## Documentation
- [Product Requirements Document (PRD)](./PRD.md)
- [Implementation Plan](./implementation-plan.md)
- [Design Plan](./design-plan.md)

---

## Features

### Customer Experience
- **Editorial Storefront:** Asymmetric hero campaign, curated material departments, spotlight featured objects, and latest arrivals strip.
- **Catalog Discovery:** Live keyword search, category filtering, price/newest sorting, and server-backed pagination.
- **Product Details:** Multi-image gallery switcher, real-time stock status (`In Stock`, `Low Stock`, `Out of Stock`), and stock-capped quantity stepper.
- **Dual-Mode Shopping Bag:** Guest `localStorage` persistence with automatic idempotent merge into MongoDB `/api/cart` upon registration or login, live slide-over glass cart drawer, and availability/stock reconciliation warnings.
- **JWT Authentication:** Registration (`customer` role enforced server-side), shared login, session persistence via `/api/auth/me`, and protected routes.
- **COD Checkout & Order History:** Transactional Cash on Delivery checkout with `Idempotency-Key` duplicate prevention, server-computed totals, immutable item snapshots, order tracking, and `processing`-stage order cancellation with atomic stock restoration.

### Administrator Studio (`/admin`)
- **Dashboard & Order Management:** Live KPI counts, order status filtering, valid status transition enforcement (`processing -> shipped | cancelled`, `shipped -> delivered | cancelled`), automatic COD `paid` sync on delivery, and single-use stock restoration on cancellation.
- **Inventory CRUD:** Full product listing (including inactive items), product creation, editing with live image preview, and soft-deletion/reactivation (`isActive`).
- **Customer Directory:** Read-only overview of registered users (passwords excluded).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7, Axios, Lucide React, Modular CSS Design Tokens |
| **Backend** | Node.js (20+), Express 4, express-validator, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS |
| **Database** | MongoDB Atlas, Mongoose 9 (ACID multi-document transactions on replica set) |
| **Deployment Targets** | Vercel (`client/`) · Render (`server/`) · MongoDB Atlas |

---

## Screenshots

> Add captured storefront and admin screenshots under `docs/screenshots/` before publishing:
> - Desktop Homepage & Editorial Hero (`docs/screenshots/home-desktop.png`)
> - Product Catalog & Slide-Over Cart Drawer (`docs/screenshots/catalog-cart.png`)
> - Mobile Responsive Storefront (`docs/screenshots/home-mobile.png`)
> - Admin Studio Dashboard (`docs/screenshots/admin-dashboard.png`)

---

## Project Structure

```text
CodeAlpha_EcommerceStore/
├── client/                         # React + Vite frontend
│   ├── public/
│   │   └── images/                 # Curated studio product & campaign photography
│   ├── src/
│   │   ├── components/             # Navbar, Footer, CartDrawer, ProductCard, Route Guards, etc.
│   │   ├── context/                # AuthContext & CartContext
│   │   ├── data/                   # Editorial categories & trust pillars metadata
│   │   ├── hooks/                  # useAuth, useCart
│   │   ├── pages/                  # Home, Products, ProductDetails, CartPage, PortalPages
│   │   ├── services/               # Axios client & API service modules
│   │   ├── styles/                 # CSS design tokens & global styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json                 # SPA fallback rewrites for Vercel
│   └── package.json
│
├── server/                         # Node.js + Express backend
│   ├── config/                     # MongoDB Atlas connection helper (db.js)
│   ├── controllers/                # auth, user, product, cart, order controllers
│   ├── middleware/                 # JWT protect/adminOnly, validation, centralized errorHandler
│   ├── models/                     # User, Product, Cart, Order Mongoose schemas
│   ├── routes/                     # REST route definitions
│   ├── utils/                      # generateToken, generateOrderNumber, seedAdmin, seedProducts
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── PRD.md
├── implementation-plan.md
├── design-plan.md
└── README.md
```

---

## Installation & Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/CodeAlpha_EcommerceStore.git
cd CodeAlpha_EcommerceStore
```

### 2. Configure Environment Variables

Copy the example files and populate your own values (**never commit `.env` files**):

```bash
# Backend
cp server/.env.example server/.env

# Frontend
cp client/.env.example client/.env
```

#### Backend Variables (`server/.env`)

| Variable | Example / Description |
|---|---|
| `NODE_ENV` | `development` (`production` on Render) |
| `PORT` | `5000` |
| `MONGO_URI` | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/codealpha_ecommerce?retryWrites=true&w=majority` |
| `JWT_SECRET` | Long random cryptographic secret string |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | `http://localhost:5173` (comma-separated origins supported in production) |
| `ADMIN_NAME` | `Admin User` |
| `ADMIN_EMAIL` | `admin@example.com` |
| `ADMIN_PASSWORD` | Strong password (minimum 6 characters) |

#### Frontend Variables (`client/.env`)

| Variable | Example / Description |
|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` (or `https://<render-service>.onrender.com/api` in production) |

### 3. Install Dependencies & Seed Database

```bash
# Install backend dependencies
cd server
npm install

# Seed initial admin user and 8 curated products (idempotent)
npm run seed:admin
npm run seed:products
```

```bash
# Install frontend dependencies
cd ../client
npm install
```

### 4. Start Both Applications

Open two terminals from the project root:

**Backend (`server/`):**
```bash
cd server
npm run dev
```
Server runs at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

**Frontend (`client/`):**
```bash
cd client
npm run dev
```
Storefront runs at `http://localhost:5173`.

---

## API Overview

Base URL: `/api`

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server and MongoDB Atlas connection status |

### Authentication & Users
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| `POST` | `/auth/login` | Public | Authenticate Customer or Admin and issue JWT |
| `GET` | `/auth/me` | Protected | Return current authenticated user profile |
| `GET` | `/users` | Admin | List all registered users without password hashes |

### Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/products` | Public | List active products (`?search=`, `?category=`, `?featured=`, `?sort=`, `?page=`, `?limit=`) |
| `GET` | `/products/admin` | Admin | List all products including inactive/soft-deleted items |
| `GET` | `/products/:id` | Public | Get single active product details |
| `POST` | `/products` | Admin | Create a new product |
| `PUT` | `/products/:id` | Admin | Update product fields, stock, or `isFeatured`/`isActive` flags |
| `DELETE` | `/products/:id` | Admin | Soft-delete product (`isActive: false`) |

### Shopping Cart
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/cart` | Protected | Get user's populated cart with live totals & warnings |
| `POST` | `/cart` | Protected | Add product or increment quantity with stock validation |
| `PUT` | `/cart/:productId` | Protected | Update cart item quantity |
| `DELETE` | `/cart/:productId` | Protected | Remove an item from the cart |
| `DELETE` | `/cart` | Protected | Clear all items from the cart |

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/orders` | Protected | Create COD order inside MongoDB transaction (supports `Idempotency-Key`) |
| `GET` | `/orders/my-orders` | Protected | Paginated order history for logged-in customer |
| `GET` | `/orders/:id` | Owner / Admin | Get order details with ownership verification |
| `PUT` | `/orders/:id/cancel` | Owner | Cancel `processing` order and restore stock atomically |
| `GET` | `/orders` | Admin | Filterable, paginated list of all customer orders |
| `PUT` | `/orders/:id/status` | Admin | Transition order status and restore stock on `cancelled` |

---

## Deployment Guide

1. **MongoDB Atlas:** Allow network access (`0.0.0.0/0`) for Render's dynamic outbound IPs.
2. **Backend (Render):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-vercel-app>.vercel.app`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
   - Run `npm run seed:admin` and `npm run seed:products` once via Render Shell (or locally against the Atlas DB).
3. **Frontend (Vercel):**
   - Root Directory: `client`
   - Framework Preset: `Vite`
   - Environment Variable: `VITE_API_URL=https://<your-render-app>.onrender.com/api`
   - `client/vercel.json` handles SPA route rewrites on browser refresh.

---

## Future Improvements
- Online payment gateway integration (Razorpay / Stripe)
- Customer product reviews and ratings submission
- Wishlist and saved addresses
- Email order confirmations and invoice generation
- Discount coupons and admin analytics charts
