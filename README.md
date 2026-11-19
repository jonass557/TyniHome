# TinyHome Luxury Living – E-Commerce Order Request & Administration System

A modern, premium, professional, and fully responsive e-commerce platform designed and engineered for bespoke modular homes, luxury garden studios, and eco-retreats.

Official Platform Currency: **British Pound Sterling (£ GBP)** exclusively across all storefronts, calculations, admin statistics, invoices, receipts, and email notifications.

---

## Key System Philosophy & Architecture

> [!IMPORTANT]
> **No Online Payment Gateway Required:** This platform is engineered around the luxury commission model. Customers do **not** enter credit cards or payment gateways online. Instead, customers select an intended payment preference (**Full Payment 100%** or **Partial Deposit with dynamic %**, defaulting to **65%**) and submit an official **Order Request**.
>
> The administrator is notified via SMTP and the real-time admin dashboard, contacts the customer directly (via one-click WhatsApp, Phone, or Email), inspects plot suitability, and **manually confirms actual payments received** into MongoDB.

---

## Required Technology Stack

- **Frontend**: React.js (Vite)
- **Styling**: Tailwind CSS with custom luxury British architectural design system
- **Icons**: Lucide React
- **UI Components**: shadcn/ui inspired accessible components, custom dialogs, modals & status badges
- **Form Management & Validation**: React Hook Form + Zod
- **Data Fetching & State**: TanStack Query (React Query v5)
- **Interactive Analytics**: Recharts
- **Backend**: Node.js with Express.js (ES Modules)
- **Database & ODM**: MongoDB with Mongoose (with automated in-memory fallback)
- **Authentication**: JWT with secure HTTP-only cookies and bcrypt password hashing
- **Image Management**: Cloudinary integration with local disk storage fallback (`/uploads`)
- **Email Notifications**: Nodemailer SMTP with professional HTML templates, retry mechanisms, and MongoDB delivery logs
- **Real-Time Communication**: Socket.IO for instantaneous order request alerts

---

## Official Currency Standard

The official currency of the entire platform is **British Pound Sterling (£ GBP)**.
- All product prices are stored and rendered in GBP (£)
- All order totals, delivery fees, and subtotals are calculated in GBP (£)
- Expected deposits and outstanding balances use GBP (£)
- Admin analytics dashboard metrics (total collected, outstanding balance, volume) are strictly in GBP (£)
- All automated emails and printable receipts are rendered in GBP (£)

---

## Modules & Features

### 1. Public Storefront
- **Responsive Navigation Bar**: Store logo, Home, Products Catalogue, Categories, Track Order, About Us, Contact, Instant Search, Staff Portal.
- **Customer Testimonials**: The **first main content section** on the homepage. Displays verified customer reviews created exclusively by the administrator, presented in a smooth automatic carousel with 5-star rating, customer photo, role, and location.
- **Product Categories**: Visual category cards showcasing available modular designs with live product counts and click-to-filter capability.
- **Product Catalogue**: Published products with high-resolution imagery, GBP (£) regular and promotional pricing, instant search, category filtering, price sorting, and availability status.
- **Product Details Page**: Interactive image gallery, detailed architectural description, full technical specifications table, availability status, stock tracker, and prominent **"ORDER NOW"** button.

### 2. Customer Order Request Form
- **Client Information**: Full name, phone number, email address, country, city, neighborhood, full delivery/site address, and optional site notes.
- **Order Breakdown**: Selected product, quantity counter, unit price, product subtotal, delivery logistics fee, and grand total in GBP (£).
- **Payment Preference Selection**:
  - **Option 1: Full Payment (100%)**
  - **Option 2: Partial Payment (Deposit)**: Dynamically calculated based on the active deposit percentage configured in MongoDB (default 65%). Live preview of expected initial deposit and remaining balance.
- **Notice & Security**: Explicit notice informing customers that no automated charge is taken online; submission is an order request.
- **Backend Verification**: Financial calculations are performed and validated strictly on the backend. Frontend prices or percentages are never trusted.

### 3. Customer Order Confirmation & Tracking
- **Order Confirmation Page**: Unique reference number (e.g. `ORD-20261118-9B21`), full financial summary, printable receipt view, and direct concierge contact instructions.
- **Live Order Tracking**: Customers enter their Order Reference and Phone Number to inspect order status progression across 10 stages, view verified payment receipts recorded by administration, and check outstanding balances.

### 4. Admin Dashboard ("RECEIVED ORDERS")
- **Authentication**: Secure JWT stored in HTTP-only cookies (`tinyhome_admin_token`) with role-based access control.
- **Executive Overview & Analytics**: Live database statistics for total orders, new requests, pending orders, partially paid, fully paid, cancelled, total amount actually collected in GBP (£), and total outstanding balances. Interactive 30-day order inflow and revenue trend charts.
- **Received Orders Module**:
  - Live order feed with real-time Socket.IO notifications.
  - Search and filter by reference, customer name, phone, product, status, and payment preference.
  - 10 distinct order statuses:
    1. *New Request*
    2. *Request Viewed*
    3. *Customer Contacted*
    4. *Awaiting Payment*
    5. *Deposit Received (manually confirmed)*
    6. *Fully Paid (manually confirmed)*
    7. *Preparing Order*
    8. *Shipped*
    9. *Delivered*
    10. *Cancelled*
  - Complete order details modal with financial snapshot, status history audit trail, and internal staff notes.
  - **One-Click Customer Outreach**: Call Customer (`tel:`), open pre-filled WhatsApp conversation (`https://wa.me/`), or launch Email (`mailto:`).
  - **Manual Payment Recording**: Record actual funds received in GBP (£), specify payment method (Bank Transfer BACS/CHAPS, Wire, Terminal, Cash), transaction reference, and notes. Automatically increments actual collected amount and decrements outstanding balance.
  - **Excel / CSV Export**: Instant export of all order requests and financial snapshots formatted for Microsoft Excel.
  - **Printable Order Receipt**: Clean printable view formatted for invoicing.
  - **Email Notification Dispatch & Retry**: Inspect delivery status and re-attempt failed email notifications.
- **Financial Settings**: Dynamically configure default deposit percentage (preset buttons for 30%, 40%, 50%, 65%, 70%, 80% or custom percentage), enable/disable partial payments, require full payment only, configure delivery fee in GBP (£), and update admin notification mailbox.
- **Product Management**: Full CRUD for modular dwellings with multi-image upload, pricing in GBP (£), promotional pricing, category assignment, stock tracking, and instant publish toggle.
- **Category Management**: Create, edit, and delete architectural categories with image uploads.
- **Testimonial Management**: Exclusively administrator-controlled customer reviews with photo upload, 1-5 star ratings, and publication status.
- **Store Branding & Legal**: Customize store name, logo, brand colors, contact telephone, WhatsApp number, Mayfair studio address, About Us editorial, terms, and privacy policy.
- **Audit & Email Logs**: Security audit trail of administrative actions and outgoing SMTP email queue status.

---

## Default Administrative Credentials

The database initialization script pre-seeds a Super Administrator:
- **Email**: `admin@tinyhome.co.uk`
- **Password**: `Admin123!*`
- **Portal URL**: `http://localhost:5173/admin/login`

---

## Installation & Local Development

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x
- (Optional) Local MongoDB daemon or MongoDB Atlas URI (If unavailable, the system automatically runs an in-memory Mongo database)

### Setup Instructions

1. **Clone repository & Install dependencies:**
   ```bash
   git clone <repo-url>
   cd Tinyhometomy
   npm install
   ```

2. **Configure Environment Variables:**
   Review `.env` in the root directory (or `server/.env`):
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   MONGODB_URI=mongodb://127.0.0.1:27017/tinyhome_ecommerce
   JWT_SECRET=tinyhome_luxury_jwt_secure_secret_2026_production_key
   JWT_EXPIRES_IN=7d
   ADMIN_NOTIFICATION_EMAIL=admin@tinyhome.co.uk
   ```

3. **Initialize Database:**
   ```bash
   npm run seed
   ```

4. **Start Development Servers (Concurrent Backend + Frontend):**
   ```bash
   npm run dev
   ```
   - **Frontend**: `http://localhost:5173`
   - **Backend API**: `http://localhost:5000/api`
   - **Admin Portal**: `http://localhost:5173/admin/login`

---

## Production Deployment

1. **Build Frontend:**
   ```bash
   npm run build
   ```
   The optimized production bundle is generated in `client/dist/`.

2. **Run Backend in Production:**
   ```bash
   npm run start
   ```

---

## License

Proprietary — All rights reserved by TinyHome Luxury Living Ltd.
