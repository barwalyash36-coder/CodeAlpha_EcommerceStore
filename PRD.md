# Product Requirements Document (PRD)
# CodeAlpha E-commerce Store

**Project Name:** CodeAlpha E-commerce Store  
**Project Type:** Full-Stack Web Application  
**Internship:** CodeAlpha – Full Stack Development  
**Version:** 1.0  
**Status:** Development Planning

---

## 1. Project Overview

The CodeAlpha E-commerce Store is a full-stack web application that allows customers to browse products, view product details, add products to their shopping cart, register or log in, and place orders online.

The application will provide a simple and user-friendly shopping experience with a responsive frontend and a secure backend.

The project will use the MERN technology stack.

### 1.1 Objectives

- Build a complete full-stack e-commerce application.
- Provide product browsing and searching functionality.
- Implement user registration and login.
- Develop shopping cart functionality.
- Allow customers to place and track orders.
- Store product, user, and order information in MongoDB.
- Implement secure REST APIs.
- Deploy the application for public access.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcrypt |
| API Communication | Axios |
| Version Control | Git and GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## 3. User Roles

The application will have two primary user roles.

### 3.1 Customer

Customers can:

- Register an account.
- Log in and log out.
- Browse available products.
- Search for products.
- View product details.
- Add products to the cart.
- Update cart quantities.
- Remove products from the cart.
- Place orders.
- View their order history.
- View individual order details.

### 3.2 Administrator

Administrators can:

- Log in through the shared login page (redirected to the admin panel based on `admin` role).
- Add new products.
- Update existing products.
- Delete or deactivate products.
- View all registered customers.
- View all orders.
- Update order status.

Administrator access must be protected using role-based authorization. Initial administrator accounts must be provisioned via a backend seed script using environment variables (not via public registration).

## 4. Functional Requirements

### 4.1 Homepage

The homepage will contain:

- Website navigation bar.
- Logo and branding.
- Search bar.
- Hero section.
- Featured products.
- Product categories.
- Latest products.
- Footer with useful links.

### 4.2 Product Listing Page

The product listing page will display all available products.

Features:

- Display products in a responsive grid.
- Show product image.
- Show product name.
- Show product price.
- Show product category.
- Search products by name.
- Filter products by category.
- Sort products by price.
- Navigate to product details.

### 4.3 Product Details Page

When a customer selects a product, the application will display:

- Product image.
- Product name.
- Product description.
- Product price.
- Available stock.
- Product category.
- Quantity selector.
- Add to Cart button.

The application must prevent customers from ordering more items than available stock.

### 4.4 Shopping Cart

Customers can manage products before placing an order.

Features:

- Add products to cart.
- Increase product quantity (capped by available stock).
- Decrease product quantity.
- Remove products from cart.
- Display product prices using a consistent currency format.
- Calculate subtotal and total order amount (MVP uses free shipping and no separate tax calculation, so total equals subtotal).
- Proceed to checkout (guest users are redirected to login and returned to checkout after authentication).
- Reconcile stale `localStorage` cart items against latest product data (flagging unavailable, deleted, or out-of-stock items and updating displayed prices).

Cart quantities and product prices must be validated by the backend during order placement.

### 4.5 User Registration and Login

Registration fields:

- Full name.
- Email address.
- Password (minimum 6 characters).
- Confirm password.

Login fields:

- Email address.
- Password.

Requirements:

- Validate user input (email format, required fields, password match and length).
- Prevent duplicate email registration.
- Ignore any `role` field supplied by the client during registration and always assign `customer`.
- Hash passwords using bcrypt.
- Authenticate users using JWT (sent via `Authorization: Bearer <token>` header or `httpOnly` cookie, with configurable expiration such as 7 days).
- Protect private routes.
- Provide logout functionality.

### 4.6 Order Processing

Customers must be able to place orders using their shopping cart.

Checkout details:

- Customer / recipient name.
- Delivery address.
- Contact number.
- Order items.
- Total amount.
- Payment method (`COD`).

Order processing workflow:

1. Customer adds products to cart.
2. Authenticated customer proceeds to checkout.
3. Customer enters delivery details.
4. Backend validates products, active status, and stock atomically (e.g., conditional stock update `stock >= quantity` or MongoDB transaction) to prevent race-condition overselling.
5. Backend calculates the total amount from database product prices.
6. Order is created in MongoDB with item snapshots (`productName`, `price`, `quantity`).
7. Product stock is decremented atomically.
8. Customer receives an order confirmation.
9. Customer can view order history.

**Payment:** The initial version will support Cash on Delivery (`COD`). Live payment gateway integration is outside the mandatory MVP scope.

### 4.7 Order Management

Customers:

- View previous orders.
- View order details (including item snapshots even if a product is later deactivated or deleted).
- Check order status.
- Optionally cancel an order only while its status is `Pending`.

Administrators:

- View all customer orders.
- Update order status.

Order statuses:

- `Pending`
- `Confirmed`
- `Shipped`
- `Delivered`
- `Cancelled`

**Cancellation & Stock Restoration:** When an order transitions to `Cancelled` (from a non-cancelled status), product stock for its items must be restored once, preventing duplicate restoration if updated repeatedly.

## 5. Application Pages

The application will contain the following pages:

| Page | Description |
|---|---|
| Home | Main landing page |
| Products | All available products with search, filter, and sort |
| Product Details | Individual product information |
| Shopping Cart | Manage selected products |
| Checkout | Enter delivery information (Protected) |
| Login | Shared Customer and Admin authentication |
| Register | New customer registration |
| My Orders | Customer order history (Protected) |
| Order Details | Individual order information (Protected) |
| Admin Dashboard | Overview and order management (Admin) |
| Admin Products | List, delete, or navigate to add/edit products (Admin) |
| Add Product | Add a new product (Admin) |
| Edit Product | Update an existing product (Admin) |
| Admin Customers | View all registered customers (Admin) |
| Not Found | Handle invalid routes |

## 6. Database Design

MongoDB will be used to store application data.

Three main collections will be created.

### 6.1 Users Collection

Stores customer and administrator information.

Fields:

- _id
- name
- email
- password
- role
- createdAt
- updatedAt

Role values:

- customer
- admin

Requirements:

- Email must be unique.
- Password must be hashed.
- Default role must be customer.

### 6.2 Products Collection

Stores product information.

Fields:

- _id
- name
- description
- price
- category
- image
- stock
- isFeatured
- isActive
- createdAt
- updatedAt

Requirements:

- Product name is required.
- Price must be greater than zero.
- Stock cannot be negative.
- `isFeatured` defaults to `false` (used for homepage featured products).
- `isActive` defaults to `true` (supports hiding/soft-deleting products without breaking historical order references).
- Product `image` must store a valid URL (entered as an external URL or uploaded via cloud storage such as Cloudinary; local disk storage on Render must be avoided due to ephemeral filesystems).

### 6.3 Orders Collection

Stores customer orders.

Fields:

- _id
- user
- customerName
- items
- shippingAddress
- contactNumber
- paymentMethod
- totalAmount
- status
- createdAt
- updatedAt

Each order item will contain:

- product
- productName
- quantity
- price

Requirements:

- Each order must belong to a registered user.
- `customerName`, `shippingAddress`, and `contactNumber` are required.
- `paymentMethod` must be validated against supported methods (`COD` for MVP).
- Order items must contain valid active products.
- Order total must be calculated by the backend.
- Stock must be checked and decremented atomically before confirming an order.

## 7. Backend API Requirements

All APIs will follow REST architecture.

Base URL:

`/api`

### 7.1 Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register customer user (`role` forced to `customer`) |
| POST | /auth/login | Login user (Customer or Admin) |
| GET | /auth/me | Get current authenticated user |

### 7.2 Product APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /products | Get active products (supports `?search=`, `?category=`, `?featured=`, `?sort=`, `?page=`, `?limit=`) |
| GET | /products/:id | Get product details |
| POST | /products | Create product (Admin) |
| PUT | /products/:id | Update product (Admin) |
| DELETE | /products/:id | Soft-delete or delete product (Admin) |

### 7.3 Order APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /orders | Place an order (Authenticated) |
| GET | /orders/my-orders | Get logged-in customer orders (Authenticated) |
| GET | /orders/:id | Get order details (Owner or Admin only) |
| PUT | /orders/:id/cancel | Cancel `Pending` order and restore stock (Owner) |
| GET | /orders | Get all orders (Admin) |
| PUT | /orders/:id/status | Update order status & restore stock on `Cancelled` (Admin) |

### 7.4 User Management APIs (Admin)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /users | Get all registered users/customers without password fields (Admin) |

### 7.5 Cart APIs

The initial version uses browser `localStorage` for cart persistence.

The frontend will manage cart operations, reconcile stale `localStorage` items against `GET /products`, and send the selected items (`productId`, `quantity`) to the backend during checkout.

The backend must validate all submitted products, active status, prices, and stock before creating an order.

## 8. Security Requirements

Security is an important part of the application.

The following measures must be implemented:

- Hash passwords using bcrypt.
- Use JWT authentication with defined expiration.
- Protect private routes.
- Implement role-based authorization (`customer` vs. `admin`).
- Prevent role escalation by ignoring client-supplied `role` on registration.
- Prevent IDOR (Insecure Direct Object Reference) on `GET /orders/:id` and `PUT /orders/:id/cancel` by verifying order ownership or admin role.
- Validate and sanitize all user inputs.
- Never trust prices or totals submitted by the frontend.
- Verify product availability and decrement stock atomically before placing orders.
- Store database credentials, admin seed credentials, and JWT secrets in environment variables.
- Configure CORS properly for the deployed frontend origin.
- Prevent unauthorized admin access.
- Never expose passwords or sensitive information in API responses.

## 9. User Interface Requirements

The website should have a modern, clean, and professional design.

### Design Guidelines

- Responsive layout.
- Simple navigation.
- Consistent colors and typography.
- Clear product cards.
- Attractive product images.
- Easy-to-use shopping cart.
- Proper loading indicators.
- Error and success messages.
- Mobile-friendly design.

### Design Direction

The application should look like a modern online shopping platform.

Avoid unnecessary animations and complicated layouts.

Prioritize usability, performance, and accessibility.

## 10. Non-Functional Requirements

### Performance

- Pages should load efficiently.
- API responses should be optimized.
- Product images should be appropriately sized.

### Reliability

- Handle server errors properly.
- Validate database operations.
- Display useful error messages.
- Prevent invalid orders.

### Maintainability

- Use reusable React components.
- Keep frontend and backend separate.
- Organize code into logical folders.
- Use meaningful naming conventions.

### Scalability

- Use modular backend routes and controllers.
- Keep database models organized.
- Design APIs for future feature expansion.

## 11. Project Folder Structure

The project should follow this structure:

```text
CodeAlpha_EcommerceStore/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   └── package.json
│
├── server/
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   │   └── seedAdmin.js
│   ├── server.js
│   └── package.json
│
├── PRD.md
├── README.md
└── .gitignore
```

## 12. Development Milestones

Development will be completed in the following phases.

### Phase 1: Planning and Setup

- Finalize PRD.
- Create project structure.
- Initialize React and Vite.
- Initialize Node.js and Express.
- Configure Tailwind CSS.

### Phase 2: Frontend Development

- Create homepage.
- Create navigation bar and footer.
- Create product listing page.
- Create product details page.
- Create shopping cart.
- Create login and registration pages.
- Create checkout page.

### Phase 3: Backend Development

- Configure Express server.
- Connect MongoDB.
- Create database models.
- Implement authentication and admin seeding script.
- Develop product APIs (with search/filter/sort/pagination).
- Develop user listing API for admin.
- Develop order APIs (atomic stock checks, ownership checks, cancellation stock restoration).
- Implement admin authorization.

### Phase 4: Integration

- Connect frontend with backend.
- Implement authentication flow and guest-to-checkout redirect.
- Fetch products from database.
- Implement cart functionality and stale item reconciliation.
- Implement order placement.
- Implement order history and cancellation.

### Phase 5: Testing and Deployment

- Test all application features.
- Fix frontend and backend bugs.
- Test API endpoints.
- Configure Vercel SPA rewrites (`vercel.json`) and deploy frontend.
- Configure CORS and deploy backend on Render.
- Connect production database and run admin seed script.
- Test the live application.

### Phase 6: Internship Submission

- Upload source code to GitHub.
- Use repository name `CodeAlpha_EcommerceStore`.
- Write project README.
- Record project demonstration video.
- Publish project video on LinkedIn.
- Submit project using the CodeAlpha submission form.

## 13. Testing Requirements

The following functionality must be tested before submission:

- User registration works and ignores client-supplied `role` values.
- Login works with valid credentials (Customer and Admin).
- Invalid login is rejected.
- Products load correctly with search, category filter, and price sort.
- Product details display correctly.
- Cart operations work and reconcile stale/out-of-stock items.
- Checkout validates customer details and redirects guests to login.
- Orders are stored in MongoDB and totals are calculated server-side.
- Stock is decremented atomically and cannot go negative.
- Cancelling an order restores stock once.
- Customers cannot access admin routes or other customers' orders.
- Admin can manage products, customers list, and orders.
- Unauthorized users cannot access protected resources.

## 14. Project Scope

### Mandatory Features (MVP)

The first working version must include:

1. Product listing.
2. Product details.
3. Shopping cart.
4. User registration.
5. User login.
6. JWT authentication.
7. MongoDB database integration.
8. Order processing.
9. Admin product management.
10. Basic order management.

### Optional Future Enhancements

These features can be added after completing the MVP:

- Online payment gateway.
- Product reviews and ratings.
- Wishlist.
- Advanced product filters.
- Email order confirmation.
- Product recommendations.
- Discount coupons.
- Analytics dashboard.

## 15. Final Deliverable

The final project should be a fully functional, responsive, and deployed e-commerce web application.

It must demonstrate:

- Frontend development using React.
- Backend development using Node.js and Express.
- MongoDB database integration.
- REST API development.
- JWT authentication.
- CRUD operations.
- Shopping cart management.
- Order processing.
- GitHub version control.
- Deployment.

The application should be tested thoroughly before final internship submission.

---

**End of Product Requirements Document**

**Project:** CodeAlpha E-commerce Store  
**Version:** 1.0
