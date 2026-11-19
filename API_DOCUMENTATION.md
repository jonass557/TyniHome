# TinyHome Luxury Living – API Documentation

All API routes are served under `/api` and strictly enforce the **British Pound Sterling (£ GBP)** currency standard.

---

## 1. Authentication (`/api/auth`)

### `POST /api/auth/login`
Logs in an administrator and sets a secure, HTTP-only cookie `tinyhome_admin_token` (also returns JWT in body for Bearer fallback).

**Request Body:**
```json
{
  "email": "admin@tinyhome.co.uk",
  "password": "Admin123!*"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOi...",
  "admin": {
    "id": "673b0f...",
    "name": "Chief Administrator",
    "email": "admin@tinyhome.co.uk",
    "role": "superadmin"
  }
}
```

### `POST /api/auth/logout`
Clears HTTP-only session cookie and creates audit log. Protected by `protectAdmin`.

### `GET /api/auth/me`
Retrieves currently authenticated administrator session profile. Protected by `protectAdmin`.

---

## 2. Product Management (`/api/products`)

### `GET /api/products` (Public)
Retrieve published products with instant search, category filtering, and sorting in GBP (£).

**Query Parameters:**
- `search` (string): Text query matching name or short description
- `category` (string): Category slug or MongoDB ObjectId
- `sort` (string): `newest`, `price_asc`, `price_desc`, `name_asc`
- `page` (number): Default `1`
- `limit` (number): Default `12`

### `GET /api/products/:identifier` (Public)
Fetch single product by slug or ObjectId, along with related products from the same category.

### `GET /api/products/admin/all` (Admin)
Fetch all products including drafts/unpublished items. Protected by `protectAdmin`.

### `POST /api/products` (Admin)
Create a new modular dwelling with specifications and multi-image gallery.

### `PUT /api/products/:id` (Admin)
Update existing product details, pricing in GBP (£), stock, or images.

### `PATCH /api/products/:id/toggle-publish` (Admin)
Toggle public storefront visibility between published and draft.

### `DELETE /api/products/:id` (Admin)
Delete a product record.

---

## 3. Categories (`/api/categories`)

### `GET /api/categories` (Public)
Returns all categories with dynamically aggregated product counts for published designs.

### `POST /api/categories` (Admin)
Create a category with image and description.

### `PUT /api/categories/:id` (Admin)
Update category.

### `DELETE /api/categories/:id` (Admin)
Delete category (prevents deletion if products are currently assigned to it).

---

## 4. Customer Testimonials (`/api/testimonials`)

### `GET /api/testimonials/public` (Public)
Fetches only published customer reviews for the homepage carousel.

### `GET /api/testimonials` (Admin)
Lists all testimonials for administration.

### `POST /api/testimonials` (Admin)
Creates a testimonial. Requires customer name, photo, star rating, role, and review text.

### `PATCH /api/testimonials/:id/toggle-publish` (Admin)
Publishes or unpublishes a customer review.

---

## 5. Orders & Financial Accounting (`/api/orders`)

### `POST /api/orders/submit` (Public)
Submits a customer order request.
- Performs strict backend calculation of prices in GBP (£), delivery fees, and dynamic deposit percentages.
- Generates unique reference (e.g. `ORD-20261118-9B21`).
- Saves order in MongoDB before attempting email delivery.
- Dispatches SMTP notification to administrator and customer.
- Emits real-time Socket.IO event to admin dashboard.

**Request Body:**
```json
{
  "productId": "673b0f...",
  "quantity": 1,
  "customer": {
    "fullName": "Lady Eleanor Vance",
    "phoneNumber": "+44 7700 900123",
    "email": "eleanor@vancemail.co.uk",
    "country": "United Kingdom",
    "city": "Bath",
    "neighborhood": "Royal Crescent",
    "deliveryAddress": "18 Royal Crescent, Bath, BA1 2EE",
    "additionalComments": "Driveway survey completed."
  },
  "paymentPreference": "partial_deposit"
}
```

### `POST /api/orders/track` (Public)
Tracks order status by `orderReference` and `phoneNumber`. Displays real-time status across 10 steps, payments manually confirmed by staff, and outstanding balance.

### `GET /api/orders` (Admin)
Lists received orders with search, filtering by status and payment preference, and pagination.

### `GET /api/orders/:idOrRef` (Admin)
Fetches complete order details, customer info, status history audit trail, and verified payment history. Automatically transitions "New Request" to "Request Viewed".

### `PATCH /api/orders/:id/status` (Admin)
Transitions order status across 10 official stages:
1. *New Request*
2. *Request Viewed*
3. *Customer Contacted*
4. *Awaiting Payment*
5. *Deposit Received*
6. *Fully Paid*
7. *Preparing Order*
8. *Shipped*
9. *Delivered*
10. *Cancelled*

### `POST /api/orders/:id/payments` (Admin)
Manually records a payment received:
- **Amount in GBP (£)**
- Payment method (`Bank Transfer (BACS / CHAPS)`, `Direct Wire`, etc.)
- Transaction reference
- Internal notes
Automatically increments `actualPaidAmount`, decrements `actualRemainingBalance`, and updates order status.

### `POST /api/orders/:id/notes` (Admin)
Appends internal staff notes to an order.

### `POST /api/orders/:id/retry-email` (Admin)
Re-attempts dispatching the administrator HTML notification email.

### `GET /api/orders/export/csv` (Admin)
Exports all orders to CSV formatted for Microsoft Excel with all financial figures in GBP (£).

---

## 6. Financial & Store Settings (`/api/settings`)

### `GET /api/settings` (Public)
Returns store branding, contact numbers, and active financial rules (default deposit %, allow partial payment, delivery fee).

### `PUT /api/settings/financial` (Admin)
Updates deposit percentage (e.g. 30%, 40%, 50%, 65%, 70%, 80%, or custom), delivery fees, and notification emails.

### `PUT /api/settings/general` (Admin)
Updates store name, tagline, logo, phone, WhatsApp number, studio address, About Us, terms, and privacy policy.

---

## 7. Media Uploads (`/api/uploads`)

### `POST /api/uploads/single` (Admin)
Uploads an image file using Multer and sends to Cloudinary (or stores under `/uploads` as fallback).
