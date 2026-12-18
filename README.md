# HotelEase

### Premium Multi-Tenant Hotel Management System

**"Everything your hotel needs. One intelligent platform."**

---

## Project Overview

**HotelEase** is a full-stack, multi-tenant **Hotel Management System (HMS)** built on the MERN stack. It centralizes hotel operations—including property setup, room types, room inventory, guest profiles, reservations, availability checks, check-in/check-out workflows, housekeeping turnovers, engineering maintenance, guest folios, billing, payments, analytics, and real-time notifications—into a single operations platform.

Multiple independent hotel properties can operate on the same HotelEase instance with strict **server-side tenant isolation**, **9-role RBAC (26 granular permissions)**, **JWT + HttpOnly refresh-token rotation**, and **JWT-authenticated Socket.IO rooms**.

> **GitHub Metadata Suggestion**
> - **Description**: `A premium multi-tenant MERN-based Hotel Management System for reservations, rooms, guests, operations, billing and analytics.`
> - **Topics**: `hotel-management`, `mern-stack`, `react`, `nodejs`, `express`, `mongodb`, `hotel-saas`, `multi-tenant`, `socketio`, `redux-toolkit`

---

## Key Features

### Hotel Management
- Property profile management (name, logo, description, contact details, address, category, star rating)
- Operational policies (`checkInTime`, `checkOutTime`, currency, timezone, tax & service charge settings)
- Multi-property creation and instant active-property switching via `HotelSwitcher`

### Room Management
- Room type rate plans (`basePrice`, `maxAdults`, `maxChildren`, `bedType`, `bedCount`, amenities, activate/deactivate, archive)
- Physical room inventory with unique `{ hotelId, roomNumber }` constraint, floor filtering, and bulk status updates
- Live Room Grid tracking operational status (`available`, `reserved`, `occupied`, `cleaning`, `dirty`, `maintenance`, `out_of_service`), housekeeping status, and maintenance flags

### Guest Management
- Guest directory with search across name, phone, email, and ID proof number
- Full guest profile with ID proof metadata, emergency contact, lifetime stays/spend, and complete reservation/invoice/payment history

### Reservation & Stay Management
- Real-time room availability engine with date overlap protection (`409 Conflict`) and server-side rate/tax calculation
- 14-day Reservation Occupancy Calendar (tape chart)
- Transactional check-in (assigns clean room, creates `Stay`, sets room `occupied`, generates folio `Invoice`)
- Transactional check-out (settles final balance, marks stay `checked_out`, sets room `cleaning`, auto-creates turnover `HousekeepingTask`)

### Housekeeping & Maintenance
- Housekeeping task queue (`pending`, `assigned`, `in_progress`, `completed`, `inspected`) restoring rooms to `available` upon completion/inspection
- Maintenance request tracking (`reported`, `assigned`, `in_progress`, `resolved`, `closed`) where critical defects block room reservation assignment until resolved

### Billing, Services & Payments
- Printable guest folios (`InvoicePreview`), add-on hotel services (`laundry`, `airport_pickup`, `room_service`, `extra_bed`, `breakfast`, `spa`, `parking`, `other`), discounts, and server-side tax recalculation
- Partial and full payments (`cash`, `card`, `upi`, `bank_transfer`, `online`) with overpayment rejection (`400 Bad Request`) and payment refunds

### Reports & Notifications
- Executive Operations Dashboard with real KPIs, clickable room-status distribution, 7D/30D/90D revenue trend, arrivals/departures, and operational snapshots
- Comprehensive Analytics (`today`, `week`, `month`, `last_month`, custom dates) by room type, payment method, booking source, housekeeping, and maintenance
- Real-time Notification Center with unread counts, mark-read, mark-all-read, and contextual navigation

---

## Screenshots

Add captured UI screenshots under `docs/screenshots/` and link them here:

| Module | Preview |
|---|---|
| Dashboard | `docs/screenshots/dashboard.png` *(add capture)* |
| Live Room Grid | `docs/screenshots/rooms.png` *(add capture)* |
| Reservations & Calendar | `docs/screenshots/reservations-calendar.png` *(add capture)* |
| Guest Management | `docs/screenshots/guests.png` *(add capture)* |
| Check-In / Check-Out | `docs/screenshots/checkin-checkout.png` *(add capture)* |
| Housekeeping & Maintenance | `docs/screenshots/operations.png` *(add capture)* |
| Invoices & Payments | `docs/screenshots/billing.png` *(add capture)* |
| Reports & Analytics | `docs/screenshots/reports.png` *(add capture)* |

---

## Technology Stack

### Frontend
- React 18, Vite 6, Tailwind CSS v4
- Redux Toolkit & React Redux (12 domain slices)
- React Router DOM v7 (with `React.lazy()` + `Suspense` route code splitting)
- Axios (with in-memory access token & automatic refresh interceptor)
- React Hook Form & Zod
- Lucide React & React Hot Toast
- Socket.IO Client

### Backend
- Node.js & Express.js
- Mongoose ODM
- JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- Socket.IO
- Joi request validation
- `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `morgan`, `nodemailer`

### Database
- MongoDB

---

## Architecture

### REST Request Lifecycle
```text
User
 ↓
React Frontend (Vite + Tailwind CSS)
 ↓
Redux Toolkit Slices / API Services
 ↓
Axios (Bearer Access Token + HttpOnly Refresh Cookie + CSRF Header)
 ↓
Express REST API (/api/v1)
 ↓
protect + requireHotelTenant + requirePermission + validate Middleware
 ↓
Thin Controllers
 ↓
Domain Services (Transactions & Business Rules)
 ↓
Mongoose Models
 ↓
MongoDB
```

### Real-Time Socket.IO Flow
```text
React (useSocket)
 ↓
Socket.IO Client (auth: { token })
 ↓
Authenticated Socket Handshake (verifyAccessToken + active user check)
 ↓
Hotel Authorization (join:hotel verifies hotelId ownership)
 ↓
Socket.IO Server (hotel:<hotelId> rooms)
 ↓
Real-Time Events (room:updated, reservation:*, housekeeping:updated, maintenance:updated, notification:new)
```

---

## Multi-Tenant Architecture

```text
Platform
 ├── Hotel A
 │    ├── Users & Staff
 │    ├── RoomTypes & Rooms
 │    ├── Guests
 │    ├── Reservations & Stays
 │    ├── Housekeeping & Maintenance
 │    └── Invoices, Payments & Reports
 │
 ├── Hotel B
 │    ├── Users & Staff
 │    ├── RoomTypes & Rooms
 │    ├── Guests
 │    ├── Reservations & Stays
 │    ├── Housekeeping & Maintenance
 │    └── Invoices, Payments & Reports
 │
 └── Hotel C ...
```

Every hotel-scoped collection stores `hotelId`. Client-supplied `hotelId` parameters are never trusted as authorization; `requireHotelTenant` and backend services enforce `req.user.hotelId` ownership and reject cross-tenant access with `403 Forbidden`.

---

## RBAC (Roles & Permissions)

HotelEase enforces **9 system roles** across **26 granular permissions** in [rbacSeed.js](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/backend/src/utils/rbacSeed.js):

| Module | Permissions | Authorized Roles |
|---|---|---|
| Dashboard | `dashboard.view` | All 9 roles |
| Hotel | `hotel.view`, `hotel.update` | View: Super Admin, Owner, GM, Front Desk, Reservation Mgr, Accountant • Update: Super Admin, Owner, GM |
| Rooms | `room.view`, `room.manage` | View: Super Admin, Owner, GM, Front Desk, Reservation Mgr, HK Mgr, HK Staff, Maintenance • Manage: Super Admin, Owner, GM, Front Desk, HK Mgr |
| Reservations | `reservation.view/create/update/cancel` | View: Super Admin, Owner, GM, Front Desk, Reservation Mgr, Accountant • Create/Update: Super Admin, Owner, GM, Front Desk, Reservation Mgr • Cancel: Super Admin, Owner, GM, Reservation Mgr |
| Guests | `guest.view`, `guest.manage` | View: Super Admin, Owner, GM, Front Desk, Reservation Mgr, Accountant • Manage: Super Admin, Owner, GM, Front Desk, Reservation Mgr |
| Housekeeping | `housekeeping.view`, `housekeeping.update` | Super Admin, Owner, GM, HK Mgr, HK Staff (+ Front Desk view) |
| Maintenance | `maintenance.view`, `maintenance.manage` | Super Admin, Owner, GM, Front Desk, HK Mgr, HK Staff, Maintenance Staff |
| Billing & Services | `payment.view/manage`, `invoice.create`, `service.manage` | View/Manage/Invoice: Super Admin, Owner, GM, Front Desk, Accountant • `service.manage`: Super Admin, Owner, GM |
| Reports | `reports.view` | Super Admin, Owner, GM, Reservation Mgr, HK Mgr, Accountant |
| Staff & Profile | `users.view/create/update/delete`, `profile.view/update` | Users: Super Admin, Owner, GM (`users.delete`: Super Admin & Owner only) • Profile: All 9 roles |

---

## Authentication & Security

```text
Login / Register
 ↓
Short-lived Access Token (in-memory) + HttpOnly Refresh Cookie + CSRF Cookie
 ↓
Protected API Requests (Authorization: Bearer + X-CSRF-Token on refresh/logout)
 ↓
Refresh Token Rotation (/api/v1/auth/refresh)
 ↓
Reuse Detection (revokes all user sessions if a rotated token is replayed)
```

Implemented security controls:
- `bcryptjs` password hashing and `jsonwebtoken` access token verification
- HttpOnly, `sameSite` refresh cookies + double-submit CSRF header verification (`verifyCsrfHeader`)
- Refresh-token rotation, session listing, single-session revocation, and logout-all-devices
- `helmet()` security headers, `cors()` origin allowlist (`env.corsOrigins`), `express-rate-limit` on auth & email endpoints
- Joi server-side request validation and sanitized production error responses (no stack traces outside `development`)
- Server-side pricing, tax, discount, and overpayment guards

---

## Database Schema & ER Diagram

Core Mongoose models in `backend/src/models/`: `Hotel`, `User`, `Role`, `Permission`, `Session`, `RoomType`, `Room`, `Guest`, `Reservation`, `Stay`, `HousekeepingTask`, `MaintenanceRequest`, `Service`, `Invoice`, `InvoiceItem`, `Payment`, `Notification`, `AuditLog`.

```mermaid
erDiagram
    HOTEL ||--o{ USER : employs
    HOTEL ||--o{ ROOMTYPE : defines
    HOTEL ||--o{ ROOM : contains
    HOTEL ||--o{ GUEST : manages
    HOTEL ||--o{ RESERVATION : receives
    HOTEL ||--o{ SERVICE : offers
    ROOMTYPE ||--o{ ROOM : categorizes
    ROOMTYPE ||--o{ RESERVATION : booked_as
    GUEST ||--o{ RESERVATION : makes
    ROOM ||--o{ RESERVATION : assigned_to
    RESERVATION ||--o| STAY : activates
    RESERVATION ||--o| INVOICE : billed_by
    INVOICE ||--o{ INVOICEITEM : contains
    INVOICE ||--o{ PAYMENT : settled_by
    ROOM ||--o{ HOUSEKEEPINGTASK : cleaned_via
    ROOM ||--o{ MAINTENANCEREQUEST : repaired_via
```

---

## Operational Flows

### Reservation & Stay Lifecycle
`Guest` → `Select Room Type` → `Check Availability (/reservations/availability)` → `Create Reservation` (`409` on overlap/critical maintenance) → `Check-In (/stays/check-in)` → `Stay Active + Room Occupied + Folio Created` → `Check-Out (/stays/check-out)` → `Settlement + Room Cleaning + Auto HousekeepingTask` → `Housekeeping Complete/Inspected` → `Room Available`

### Billing Flow
`Reservation / Stay` → `Invoice` (`issued`) → `Add InvoiceItems / Services` → `Apply Discount` → `Server Tax Recalculation` → `Record Payment` (`400` on negative/overpayment) → `Balance Due = 0 (paid)` / `Refund (/payments/:id/refund)`

### Real-Time Socket.IO Events
- **Client → Server**: `join:hotel`, `leave:room`, `foundation:ping`
- **Server → Hotel Room (`hotel:<hotelId>`)**: `room:updated`, `room:bulkUpdated`, `reservation:created`, `reservation:updated`, `housekeeping:updated`, `maintenance:updated`, `notification:new`, `socket:error`

---

## Project Structure

```text
hms/
├── backend/
│   ├── src/
│   │   ├── config/          # env, db, cloudinary
│   │   ├── controllers/     # thin HTTP handlers
│   │   ├── jobs/            # reservation reminder job
│   │   ├── middleware/      # auth, RBAC/tenant, rateLimit, validation, error
│   │   ├── models/          # 18 Mongoose schemas
│   │   ├── routes/          # /api/v1 Express routers
│   │   ├── services/        # transactional business logic
│   │   ├── sockets/         # authenticated Socket.IO server
│   │   ├── utils/           # rbacSeed, logger, pagination, transactionHelper
│   │   └── validations/     # Joi schemas
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/              # Netlify _redirects
│   ├── src/
│   │   ├── components/      # reusable layout, common, rooms, guests, reservations, billing, operations UI
│   │   ├── constants/       # brand, roles, routes
│   │   ├── hooks/           # useSocket
│   │   ├── layouts/         # AuthLayout, DashboardLayout
│   │   ├── pages/           # 20+ HMS operational & auth pages
│   │   ├── redux/           # store + 12 slices
│   │   ├── routes/          # AppRoutes with 21 React.lazy routes
│   │   ├── services/        # Axios API client & endpoint wrappers
│   │   └── styles/          # Tailwind CSS v4 + reduced-motion globals
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── docs/                    # Viva & architecture documentation
├── CHANGELOG.md
├── CONTRIBUTING.md
└── README.md
```

---

## Installation & Development

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` (backend runs on `http://localhost:5000` by default). Ensure MongoDB is running locally or configure `MONGODB_URI` in `backend/.env`.

---

## API Overview (`/api/v1`)

| Group | Base Path | Purpose |
|---|---|---|
| Auth | `/api/v1/auth` | Register, login, refresh rotation, logout, logout-all, sessions, email/password reset |
| Users & Roles | `/api/v1/users`, `/api/v1/roles` | Hotel staff CRUD, profile/avatar, RBAC role listing |
| Hotels | `/api/v1/hotels` | Current property profile, settings/taxes, logo, multi-property creation & switching |
| Rooms & Types | `/api/v1/room-types`, `/api/v1/rooms` | Rate tiers, room inventory, live status & bulk status updates |
| Guests | `/api/v1/guests` | Guest CRM, search, archive, full reservation/invoice/payment history |
| Reservations & Stays | `/api/v1/reservations`, `/api/v1/stays` | Availability engine, 14-day calendar, booking CRUD, transactional check-in & check-out |
| Operations | `/api/v1/housekeeping`, `/api/v1/maintenance` | Turnover tasks and maintenance tickets with critical room blocking |
| Billing & Services | `/api/v1/invoices`, `/api/v1/payments`, `/api/v1/services` | Folios, line items, discounts, payments, refunds, add-on service catalog |
| Reports & Alerts | `/api/v1/reports`, `/api/v1/notifications` | Dashboard KPIs, period analytics, hotel notification center |
| Health | `/health`, `/api/health`, `/api/v1/health` | Liveness/readiness check |

---

## Deployment Guide

- **Database**: MongoDB Atlas (`MONGODB_URI=<your-production-mongodb-uri>`)
- **Backend (Render / Railway / Node Host)**:
  - Root/Command: `cd backend && npm start` (`node src/server.js`)
  - Set `NODE_ENV=production`, strong `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`, `CORS_ORIGINS`, `FRONTEND_URL`, and SMTP credentials.
- **Frontend (Vercel / Netlify)**:
  - Build command: `npm run build` (output directory: `dist`)
  - Set `VITE_API_URL` and `VITE_SOCKET_URL` to your deployed backend URL.
  - SPA fallback is preconfigured in `frontend/vercel.json` and `frontend/public/_redirects`.

---

## DEMO ACCOUNTS

HotelEase includes an isolated, idempotent demo environment (`hotelease_demo`) pre-populated with realistic property data so evaluators can test the **Admin Panel**, **Staff Panel**, and **Customer Portal** without touching production records.

### Demo Hotel Identity
- **Property**: HotelEase Grand Palace (`hotelease-grand-palace`, 5-Star Luxury)
- **Location**: 742 Royal Boulevard, Metropolis, NY 10001, USA
- **Contact**: `concierge@grandpalace.hotelease.demo` | `+1-555-019-2026`
- **Policies**: Check-in `14:00` | Check-out `11:00` | Currency `USD` | Timezone `America/New_York`
- **Tax & Charges**: Occupancy & VAT Tax `12%` (enabled), Service Charge `5%`

### Safe Demo Environment Configuration

Add or verify the following variables in `backend/.env` (never enable `DEMO_MODE=true` when `NODE_ENV=production`):

```env
NODE_ENV=development
DEMO_MODE=true
DEMO_DATABASE_URI=mongodb://127.0.0.1:27017/hotelease_demo
DEMO_DEFAULT_PASSWORD=DemoPass@2026
```

### Demo Management Commands

```bash
# Seed or safely re-run idempotent demo data into hotelease_demo (no duplicates)
npm --prefix backend run seed:demo

# Verify record counts, date overlap integrity, invoice math, and live KPIs
npm --prefix backend run demo:check

# Reset ONLY the isolated demo database (refuses non-demo DBs and production), re-seed & verify
npm --prefix backend run demo:reset

# Launch backend server connected strictly to the isolated demo database
npm --prefix backend run demo
```

### Pre-Seeded Demo Credentials

All demo accounts use the configured local `DEMO_DEFAULT_PASSWORD` (default: `DemoPass@2026`). Never reuse demo credentials in production.

| Panel | Role (`slug`) | Email | Showcase Focus |
|---|---|---|---|
| Admin Panel | Hotel Owner (`hotel_owner`) | `owner@grandpalace.demo` | Full hotel config, staff & roles, audit logs (`/audit-logs`), analytics |
| Staff / Ops | General Manager (`general_manager`) | `gm@grandpalace.demo` | All operational oversight, staff & reports |
| Staff Panel | Front Desk (`front_desk`) | `frontdesk@grandpalace.demo` | Check-in (`DEMO-RES-1005`), check-out (`DEMO-RES-1004`), folios, guest requests |
| Staff Panel | Receptionist (`front_desk`) | `reception@grandpalace.demo` | Guest directory, reservations & check-in desk |
| Staff Panel | Reservation Manager (`reservation_manager`) | `reservations@grandpalace.demo` | Availability engine, 14-day calendar, cancellations |
| Staff Panel | Housekeeping Manager (`housekeeping_manager`) | `hkmanager@grandpalace.demo` | Room inspection & housekeeping dispatch |
| Staff Panel | Housekeeping Staff (`housekeeping_staff`) | `housekeeping@grandpalace.demo` | Room turnovers (`102`, `502`) & maintenance reporting |
| Staff Panel | Maintenance Engineer (`maintenance_staff`) | `maintenance@grandpalace.demo` | Critical block (`Room 103`), HVAC & electrical repairs |
| Staff / Billing | Accountant (`accountant`) | `accountant@grandpalace.demo` | Invoices, payments, refunds (`DEMO-REFUND-DEP-7002`), revenue analytics |
| Customer Portal | Customer (`customer`) | `priya.nair@guest.demo` | Active Stay (`Room 202`), service requests, partially paid folio |
| Customer Portal | Customer (`customer`) | `alex.morgan@guest.demo` | Completed stay history (`DEMO-RES-1001`) + upcoming stay (`DEMO-RES-1006`) |
| Customer Portal | Customer (`customer`) | `carlos.mendez@guest.demo` | Today confirmed arrival (`DEMO-RES-1005`, `Room 203`) + cancelled history |

### Accessing Each Panel
1. Start the demo backend (`npm --prefix backend run demo`) and frontend (`npm --prefix frontend run dev`), then open `http://localhost:5173/login`.
2. **Admin Panel**: Sign in as `owner@grandpalace.demo` -> opens `/dashboard`, `/staff`, `/reports`, `/hotel`, and `/audit-logs`.
3. **Staff Panel**: Sign in as `frontdesk@grandpalace.demo`, `housekeeping@grandpalace.demo`, `maintenance@grandpalace.demo`, or `accountant@grandpalace.demo` -> role-tailored `/dashboard`, `/rooms`, `/check-in`, `/check-out`, `/housekeeping`, `/maintenance`, and `/services`.
4. **Customer Portal**: Sign in as `priya.nair@guest.demo` or `alex.morgan@guest.demo` -> automatically routes to `/customer/dashboard`, `/customer/stay`, `/customer/services`, `/customer/invoices`, and `/customer/payments`.

---

## Testing

```bash
# Frontend production build
npm --prefix frontend run build

# End-to-end HMS integration suite (against local MongoDB)
node <path-to>/test_hms_e2e.mjs
```

---

## Additional Documentation

Detailed architecture, RBAC, database, API, and deployment guides are available in [`docs/`](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/):
- [Project Overview](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/PROJECT_OVERVIEW.md)
- [Architecture](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/ARCHITECTURE.md)
- [API Overview](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/API_OVERVIEW.md)
- [RBAC Matrix](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/RBAC.md)
- [Database Schema](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/DATABASE.md)
- [Deployment Guide](file:///c:/Users/Deepanshi/OneDrive/Desktop/hms/docs/DEPLOYMENT.md)

---

## Future Improvements

- Automated Jest/Vitest unit test suite alongside the E2E integration suite
- External payment gateway webhook integration (e.g., Stripe/Razorpay)
- Automated scheduled report exports (CSV/PDF)
- Multi-currency exchange rate conversion for multi-region hotel groups

## Author & License

- **Project**: HotelEase Multi-Tenant HMS
- **License**: No license file is currently included in the repository; MIT or Apache-2.0 is recommended before public distribution.
