# Implementation Plan — CodeAlpha E-commerce Store

**Source Document:** [PRD.md](./PRD.md) (v1.0)  
**Architecture:** MERN Stack — Separate `client/` (React + Vite + Tailwind CSS + Axios) and `server/` (Node.js + Express.js + MongoDB/Mongoose + JWT + bcrypt)  
**Deployment Targets:** Vercel (`client/`) & Render (`server/`) + MongoDB Atlas  

---

## Milestone 1: Project setup and configuration

### Objective
Establish the separated monorepo directory structure, initialize Git, scaffold the React + Vite + Tailwind CSS frontend and Node.js + Express backend, and configure environment templates and deployment config files.

### Tasks to complete
- Initialize Git in `CodeAlpha_EcommerceStore/` and create root `.gitignore` and `README.md`.
- Scaffold `client/` using Vite's React template and configure Tailwind CSS and PostCSS.
- Create the modular `client/src/` subdirectories (`components/`, `pages/`, `context/`, `services/`, `hooks/`, `assets/`).
- Add `client/vercel.json` for single-page application (SPA) fallback rewrites so nested routes work on refresh.
- Initialize `server/` as a Node.js project and create the modular `server/` subdirectories (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `utils/`).
- Create `server/.env.example` and `client/.env.example` documenting all required environment variables (`PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `VITE_API_URL`).

### Files to create or modify
- `.gitignore`
- `README.md`
- `client/package.json`
- `client/vite.config.js`
- `client/tailwind.config.js`
- `client/postcss.config.js`
- `client/index.html`
- `client/src/main.jsx`
- `client/src/App.jsx`
- `client/src/index.css`
- `client/vercel.json`
- `client/.env.example`
- `server/package.json`
- `server/server.js`
- `server/.env.example`

### Required dependencies
- **Frontend (`client/`):** `react`, `react-dom`, `react-router-dom`, `axios`, `lucide-react`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer`
- **Backend (`server/`):** `express`, `dotenv`, `cors`, `nodemon` (dev)

### Expected output
A clean, version-controlled `CodeAlpha_EcommerceStore/` repository with separate `client/` and `server/` folders, working Tailwind styling in the Vite dev server, and documented environment variable templates.

### Testing checklist
- [ ] `npm run dev` inside `client/` starts Vite without errors and renders Tailwind styles.
- [ ] `git status` confirms `.env` and `node_modules/` are ignored by `.gitignore`.
- [ ] `client/` and `server/` folders match the structure defined in `PRD.md` Section 11.

---

## Milestone 2: Frontend UI development

### Objective
Build all responsive customer and administrator UI pages, reusable components, and client-side routing using React Router and Tailwind CSS (initially backed by placeholder/mock UI state before API integration).

### Tasks to complete
- Build shared layout and UI components: `Navbar` (logo, search bar, links, cart badge, auth menu), `Footer`, `ProductCard`, `Loader`, `AlertBanner`, `ProtectedRoute`, and `AdminRoute`.
- Build customer-facing pages:
  - `Home`: hero section, featured products section, product categories section, latest products section.
  - `Products`: responsive product grid with search by name, category filter, price/newest sort, and pagination controls.
  - `ProductDetails`: image, description, price, category, stock availability, quantity selector capped at available stock, and Add to Cart action.
  - `Cart` (Shopping Cart) and `Checkout` (customer name, delivery address, contact number, COD payment summary).
  - `Login` (shared for Customer and Admin) and `Register` (full name, email, password, confirm password).
  - `MyOrders` and `OrderDetails` (including status badge and Cancel action for `Pending` orders).
- Build administrator pages:
  - `AdminDashboard` (summary metrics and order management table with status dropdown).
  - `AdminProducts` (product list with edit and delete/deactivate controls).
  - `AddProduct` and `EditProduct` (form with image URL preview, `isFeatured`, `isActive`, price, stock, category).
  - `AdminCustomers` (registered users/customers table).
- Build `NotFound` (`*`) page and configure all routes in `App.jsx`.

### Files to create or modify
- `client/src/App.jsx`
- `client/src/components/Navbar.jsx`
- `client/src/components/Footer.jsx`
- `client/src/components/ProductCard.jsx`
- `client/src/components/Loader.jsx`
- `client/src/components/AlertBanner.jsx`
- `client/src/components/ProtectedRoute.jsx`
- `client/src/components/AdminRoute.jsx`
- `client/src/pages/Home.jsx`
- `client/src/pages/Products.jsx`
- `client/src/pages/ProductDetails.jsx`
- `client/src/pages/Cart.jsx`
- `client/src/pages/Checkout.jsx`
- `client/src/pages/Login.jsx`
- `client/src/pages/Register.jsx`
- `client/src/pages/MyOrders.jsx`
- `client/src/pages/OrderDetails.jsx`
- `client/src/pages/admin/AdminDashboard.jsx`
- `client/src/pages/admin/AdminProducts.jsx`
- `client/src/pages/admin/AddProduct.jsx`
- `client/src/pages/admin/EditProduct.jsx`
- `client/src/pages/admin/AdminCustomers.jsx`
- `client/src/pages/NotFound.jsx`

### Required dependencies
- `react-router-dom`
- `tailwindcss`
- `lucide-react`

### Expected output
Complete, responsive, mobile-friendly storefront and admin UI covering all 15 pages listed in `PRD.md` Section 5 with consistent typography, colors, loading indicators, and error/success states.

### Testing checklist
- [ ] All routes resolve cleanly and invalid URLs render `NotFound`.
- [ ] Layout adapts cleanly across mobile, tablet, and desktop viewports with no horizontal overflow.
- [ ] Forms include accessible labels, required field indicators, and inline validation feedback.
- [ ] Navigation bar displays search input, cart item count badge, and role-appropriate links.

---

## Milestone 3: Backend setup

### Objective
Configure the Express.js server, MongoDB connection helper, CORS policy, input validation helpers, and centralized error-handling middleware so all API modules follow a clean MVC/layered structure.

### Tasks to complete
- Configure `server/config/db.js` to connect to MongoDB via `MONGO_URI` with connection status logging and graceful exit on startup failure.
- Set up Express app in `server/server.js` with JSON body parsing, URL-encoded parsing, and strict CORS configured for `CLIENT_URL`.
- Add a health-check endpoint (`GET /api/health`) to verify server and database availability.
- Implement `notFound` (404) and centralized `errorHandler` middleware (handling Mongoose validation errors, duplicate key `11000` errors, invalid `ObjectId` cast errors, and hiding stack traces in production).
- Add request validation middleware wrapper (`validateMiddleware.js`) using `express-validator`.

### Files to create or modify
- `server/server.js`
- `server/config/db.js`
- `server/middleware/errorMiddleware.js`
- `server/middleware/validateMiddleware.js`

### Required dependencies
- `express`
- `mongoose`
- `dotenv`
- `cors`
- `express-validator`

### Expected output
A running Express server under `/api` connected to MongoDB with standardized JSON error responses and CORS protection ready for feature routes.

### Testing checklist
- [ ] Starting `server/` connects to MongoDB and logs confirmation.
- [ ] `GET /api/health` returns `200 OK` with status JSON.
- [ ] Requesting an unknown route returns a `404` JSON error without crashing the server.
- [ ] CORS allows configured `CLIENT_URL` and blocks unauthorized origins in production mode.

---

## Milestone 4: MongoDB database models

### Objective
Define Mongoose schemas, validation rules, indexes, and the idempotent admin seed script matching the database design in `PRD.md` Section 6.

### Tasks to complete
- Create `User` model (`name`, `email` unique lowercase, `password` min 6 chars with `select: false`, `role` enum `['customer', 'admin']` defaulting to `'customer'`, timestamps) with bcrypt pre-save hashing and password comparison method.
- Create `Product` model (`name`, `description`, `price` > 0, `category`, `image` validated URL, `stock` >= 0, `isFeatured` default `false`, `isActive` default `true`, timestamps) with text/category indexes for search and filtering.
- Create `Order` model (`user` ref `User`, `customerName`, `items` array of `{ product, productName, quantity, price }`, `shippingAddress`, `contactNumber`, `paymentMethod` enum `['COD']`, `totalAmount` >= 0, `status` enum `['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']` default `'Pending'`, timestamps).
- Create `server/utils/seedAdmin.js` to provision the initial administrator account from environment variables (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) safely and idempotently.

### Files to create or modify
- `server/models/User.js`
- `server/models/Product.js`
- `server/models/Order.js`
- `server/utils/seedAdmin.js`
- `server/package.json` (add `"seed:admin"` script)

### Required dependencies
- `mongoose`
- `bcryptjs`
- `dotenv`

### Expected output
Three validated Mongoose models (`User`, `Product`, `Order`) enforcing data integrity at the schema level, plus a CLI seed script that creates an initial `admin` user without duplicating existing records.

### Testing checklist
- [ ] Attempting to create duplicate user emails triggers a unique constraint error.
- [ ] User passwords are stored hashed (never plaintext) and excluded by default on queries.
- [ ] `Product` rejects `price <= 0` and `stock < 0`.
- [ ] Running `npm run seed:admin` creates an `admin` account once and skips safely on repeat runs.

---

## Milestone 5: User registration and JWT authentication

### Objective
Implement secure customer registration, shared customer/admin login, JWT issuance and verification, role-based access control (`customer` vs. `admin`), and the admin user-listing endpoint.

### Tasks to complete
- Create `server/utils/generateToken.js` to sign JWTs using `JWT_SECRET` and `JWT_EXPIRES_IN`.
- Implement `authController.js` and `authRoutes.js`:
  - `POST /api/auth/register`: validate name, email, password (min 6 chars), reject duplicate email, ignore any client-supplied `role` (always force `'customer'`), return user summary + JWT.
  - `POST /api/auth/login`: validate email & password, verify password with bcrypt, return user summary + JWT.
  - `GET /api/auth/me`: return current authenticated user profile.
- Implement `authMiddleware.js`:
  - `protect`: parse `Authorization: Bearer <token>`, verify JWT, load `req.user` (without password), return `401` on missing/expired/invalid tokens.
  - `adminOnly`: verify `req.user.role === 'admin'`, return `403` otherwise.
- Implement `userController.js` and `userRoutes.js`:
  - `GET /api/users` (Admin only): return all registered users/customers without `password` fields.
- Mount `/api/auth` and `/api/users` in `server/server.js`.

### Files to create or modify
- `server/utils/generateToken.js`
- `server/middleware/authMiddleware.js`
- `server/controllers/authController.js`
- `server/routes/authRoutes.js`
- `server/controllers/userController.js`
- `server/routes/userRoutes.js`
- `server/server.js`

### Required dependencies
- `jsonwebtoken`
- `bcryptjs`
- `express-validator`

### Expected output
Working authentication and role-based authorization APIs where customers receive JWTs on signup/login, passwords are never returned, and admin-only routes reject customer tokens.

### Testing checklist
- [ ] `POST /api/auth/register` creates a user with `role: "customer"` even if `role: "admin"` is sent in the body.
- [ ] Registering with an existing email returns `400`/`409`.
- [ ] `POST /api/auth/login` succeeds for valid Customer and Admin credentials and rejects invalid passwords with `401`.
- [ ] `GET /api/auth/me` requires a valid Bearer token and omits `password`.
- [ ] `GET /api/users` returns `200` for an Admin token and `403` for a Customer token.

---

## Milestone 6: Product APIs and product management

### Objective
Implement public product catalog endpoints (with search, category filtering, featured filter, sorting, and pagination) and admin-only product CRUD endpoints supporting image URLs and soft deletion.

### Tasks to complete
- Implement `productController.js` and `productRoutes.js`:
  - `GET /api/products`: return `isActive: true` products (with optional admin override query if needed for admin table) supporting `?search=`, `?category=`, `?featured=true`, `?sort=` (`price_asc`, `price_desc`, `newest`), `?page=`, and `?limit=`. Return items + pagination metadata.
  - `GET /api/products/:id`: fetch single active product by ID (`404` if not found or inactive).
  - `POST /api/products` (Admin): validate required fields, valid image URL, `price > 0`, `stock >= 0`.
  - `PUT /api/products/:id` (Admin): update product attributes, `isFeatured`, `isActive`, and `stock`.
  - `DELETE /api/products/:id` (Admin): soft-delete (`isActive: false`) so historical orders retain product references cleanly.
- Mount `/api/products` in `server/server.js`.

### Files to create or modify
- `server/controllers/productController.js`
- `server/routes/productRoutes.js`
- `server/server.js`

### Required dependencies
- `express`
- `mongoose`
- `express-validator`

### Expected output
Complete RESTful Product APIs supporting catalog discovery on the storefront and protected CRUD management for administrators.

### Testing checklist
- [ ] `GET /api/products` filters accurately by `search`, `category`, `featured=true`, sorts by `price_asc` / `price_desc` / `newest`, and paginates properly.
- [ ] `GET /api/products/:id` returns `404` for nonexistent or soft-deleted products.
- [ ] `POST`, `PUT`, and `DELETE /api/products` succeed with Admin JWT and return `403` with Customer JWT or `401` when unauthenticated.
- [ ] Invalid `price <= 0`, `stock < 0`, or missing image URL returns `400` validation errors.

---

## Milestone 7: Shopping cart functionality

### Objective
Implement client-side shopping cart state management persisted in `localStorage`, enforce stock limits, calculate MVP totals, and reconcile stale cart items against live product data from the backend.

### Tasks to complete
- Create `client/src/context/CartContext.jsx` and `client/src/hooks/useCart.js`:
  - Load and persist cart entries (`productId`, `name`, `price`, `image`, `stock`, `quantity`) in `localStorage`.
  - Implement `addToCart`, `updateQuantity` (bounded between `1` and available `stock`), `removeFromCart`, and `clearCart`.
  - Compute `itemCount`, `subtotal`, and `totalAmount` (MVP uses free shipping and no separate tax, so `totalAmount = subtotal`).
  - Implement `reconcileCart` that queries current product details on Cart/Checkout load to detect deleted/inactive products, out-of-stock items, stock reductions, or price changes and warns the user.
- Connect `ProductCard`, `ProductDetails`, `Navbar` cart badge, and `Cart` page to `CartContext`.
- Implement guest checkout redirect: clicking "Proceed to Checkout" when unauthenticated redirects to `/login?redirect=/checkout` and returns the user to `/checkout` after login.

### Files to create or modify
- `client/src/context/CartContext.jsx`
- `client/src/hooks/useCart.js`
- `client/src/services/productService.js`
- `client/src/components/Navbar.jsx`
- `client/src/components/ProductCard.jsx`
- `client/src/pages/ProductDetails.jsx`
- `client/src/pages/Cart.jsx`

### Required dependencies
- `react`
- `react-router-dom`
- `axios`

### Expected output
Persistent, responsive shopping cart that survives page reloads, prevents exceeding available stock, reconciles stale catalog items, and smoothly transitions guests through login to checkout.

### Testing checklist
- [ ] Adding, incrementing, decrementing, and removing items updates cart state, `localStorage`, and the Navbar badge immediately.
- [ ] Quantity cannot be increased above a product's available `stock` or below `1`.
- [ ] Refreshing the browser preserves cart contents.
- [ ] If a product is deactivated or its price/stock changes in the DB, opening `/cart` flags the discrepancy and refreshes prices/availability.
- [ ] Unauthenticated users clicking Checkout are routed to `/login` and returned to `/checkout` upon login.

---

## Milestone 8: Checkout and order processing

### Objective
Implement secure server-side order creation with atomic stock deduction, server-computed totals, IDOR-protected order retrieval, customer cancellation for `Pending` orders, and admin status management with single-use stock restoration.

### Tasks to complete
- Implement `orderController.js` and `orderRoutes.js`:
  - `POST /api/orders` (Protected):
    - Validate `customerName`, `shippingAddress`, `contactNumber`, `paymentMethod` (`'COD'`), and non-empty `items` (`[{ productId, quantity }]`).
    - Look up all products from MongoDB, verify `isActive: true`, and never trust client-submitted prices or totals.
    - Perform atomic stock decrements (`Product.findOneAndUpdate({ _id, isActive: true, stock: { $gte: quantity } }, { $inc: { stock: -quantity } })`); if any item lacks stock, roll back earlier decrements in the request (or use a MongoDB transaction) and return `400`.
    - Calculate `totalAmount` server-side and save `Order` with item snapshots (`product`, `productName`, `quantity`, `price`).
  - `GET /api/orders/my-orders` (Protected): return orders belonging to `req.user._id` sorted newest first.
  - `GET /api/orders/:id` (Protected): enforce IDOR check (`order.user.equals(req.user._id)` or `req.user.role === 'admin'`); return `403` otherwise.
  - `PUT /api/orders/:id/cancel` (Protected): verify ownership, allow cancellation only if `status === 'Pending'`, atomically transition `Pending -> Cancelled`, and restore product stock once.
  - `GET /api/orders` (Admin): return all orders with user details sorted newest first.
  - `PUT /api/orders/:id/status` (Admin): validate allowed statuses (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`); if transitioning from non-`Cancelled` to `Cancelled`, atomically update and restore stock once (prevent double restoration).
- Mount `/api/orders` in `server/server.js`.

### Files to create or modify
- `server/controllers/orderController.js`
- `server/routes/orderRoutes.js`
- `server/server.js`

### Required dependencies
- `express`
- `mongoose`
- `express-validator`

### Expected output
Transactional/atomic order processing APIs that guarantee accurate totals, prevent negative stock under concurrent requests, enforce ownership checks, and safely restore stock on cancellation.

### Testing checklist
- [ ] `POST /api/orders` ignores tampered prices from the client and computes `totalAmount` from DB prices.
- [ ] Ordering more than available stock returns `400` and leaves all product stock counts unchanged.
- [ ] Successful order creation saves item snapshots and decrements `stock` accurately.
- [ ] `GET /api/orders/:id` returns `403` when Customer A requests Customer B's order, and `200` for owner or Admin.
- [ ] Cancelling a `Pending` order sets status to `Cancelled` and restores stock once; cancelling twice or cancelling a `Shipped` order is rejected.

---

## Milestone 9: Frontend and backend integration

### Objective
Connect every React page and context to the live Express REST APIs via Axios, implement persistent JWT authentication, and wire up complete end-to-end customer and admin workflows.

### Tasks to complete
- Create `client/src/services/api.js` (Axios instance configured with `VITE_API_URL`, request interceptor attaching `Authorization: Bearer <token>`, response interceptor handling `401` session expiration).
- Create service modules: `authService.js`, `productService.js`, `orderService.js`, `userService.js`.
- Create `client/src/context/AuthContext.jsx` and `client/src/hooks/useAuth.js` to store JWT, call `GET /api/auth/me` on startup, handle login/register/logout, and expose `user`, `isAuthenticated`, `isAdmin`, `loading`.
- Wire `ProtectedRoute` and `AdminRoute` to `AuthContext`.
- Connect customer pages (`Home`, `Products`, `ProductDetails`, `Cart`, `Checkout`, `Login`, `Register`, `MyOrders`, `OrderDetails`) to live APIs with loading spinners, inline form errors, and success notifications.
- Connect admin pages (`AdminDashboard`, `AdminProducts`, `AddProduct`, `EditProduct`, `AdminCustomers`) to live admin APIs.
- Clear the cart on successful order placement and redirect to the newly created order confirmation / `OrderDetails` page.

### Files to create or modify
- `client/src/services/api.js`
- `client/src/services/authService.js`
- `client/src/services/productService.js`
- `client/src/services/orderService.js`
- `client/src/services/userService.js`
- `client/src/context/AuthContext.jsx`
- `client/src/hooks/useAuth.js`
- `client/src/components/ProtectedRoute.jsx`
- `client/src/components/AdminRoute.jsx`
- `client/src/pages/*` (replace placeholder/mock data with live service calls)

### Required dependencies
- `axios`
- `react-router-dom`

### Expected output
A fully integrated MERN application where frontend actions persist directly to MongoDB and reflect real-time product, authentication, order, and inventory state.

### Testing checklist
- [ ] Registering, logging in, refreshing the browser, and logging out work seamlessly via JWT + `/api/auth/me`.
- [ ] Admin login redirects to `/admin`; customer login redirects to `/` or the saved `redirect` path (e.g., `/checkout`).
- [ ] Homepage featured and latest products, catalog search/filter/sort, and product details load from MongoDB.
- [ ] Placing a COD order saves in MongoDB, clears `localStorage` cart, reduces product stock, and appears in `MyOrders`.
- [ ] Admin can create/edit/deactivate products, view registered customers, and update order statuses, with changes immediately visible on the storefront.

---

## Milestone 10: Testing, debugging and deployment

### Objective
Execute full security, functional, and cross-device verification against `PRD.md` Section 13, deploy the database, backend, and frontend to production, and prepare final CodeAlpha internship deliverables.

### Tasks to complete
- Run end-to-end verification across all features, edge cases, and security checks (role escalation, IDOR, negative stock prevention, stale cart reconciliation, invalid inputs, error handling).
- Fix any UI responsiveness, CORS, routing, or API edge-case bugs discovered during testing.
- Provision MongoDB Atlas cluster, database user, and network access rules.
- Deploy `server/` to Render:
  - Set production environment variables (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `ADMIN_*`).
  - Run `seedAdmin.js` against the production database.
- Deploy `client/` to Vercel:
  - Set `VITE_API_URL` to the live Render `/api` base URL.
  - Verify `vercel.json` SPA rewrites work on deep links (`/products/:id`, `/orders/:id`, `/admin`).
- Run a live smoke test on the deployed Vercel + Render URLs.
- Finalize `README.md` (overview, features, tech stack, local setup, environment variables, API endpoints, live URLs, screenshots).
- Push final repository to GitHub (`CodeAlpha_EcommerceStore`), record demonstration video, publish on LinkedIn, and submit via the CodeAlpha form.

### Files to create or modify
- `README.md`
- `client/vercel.json` (verify rewrite rules in production)
- `server/.env.example` / `client/.env.example` (verify accuracy)

### Required dependencies
- No new runtime dependencies; uses production hosting accounts for MongoDB Atlas, Render, Vercel, and Git/GitHub.

### Expected output
A live, publicly accessible, tested MERN e-commerce web application hosted on Vercel and Render with complete documentation and internship submission assets.

### Testing checklist
- [ ] All 13 items in `PRD.md` Section 13 pass on both local and live production URLs.
- [ ] Refreshing nested routes (e.g., `/products/:id`, `/orders/:id`) on Vercel returns `200 OK` without 404 errors.
- [ ] CORS allows requests only from the deployed Vercel domain (and configured dev origin) without browser console errors.
- [ ] Production admin account seeded via `seedAdmin.js` logs in and manages products/orders/customers cleanly.
- [ ] No secrets, `.env` files, or credentials are committed to GitHub.
