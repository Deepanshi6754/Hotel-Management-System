# HotelEase — API Overview (`/api/v1`)

All protected endpoints require `Authorization: Bearer <accessToken>` and enforce hotel tenant isolation via `requireHotelTenant` and `requirePermission`.

| Route Prefix | Key Operations |
|---|---|
| `/api/v1/auth` | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `POST /logout-all`, `GET /me`, `POST /forgot-password`, `POST /reset-password`, `POST /change-password`, `POST /verify-email`, `GET /sessions`, `DELETE /sessions/:sessionId` |
| `/api/v1/users` | `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, plus `/profile` & `/profile/avatar` |
| `/api/v1/roles` | `GET /` (system & hotel roles) |
| `/api/v1/hotels` | `GET /`, `POST /`, `GET /current`, `PATCH /current`, `PATCH /current/logo`, `PATCH /switch/:hotelId` |
| `/api/v1/room-types` | `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id` |
| `/api/v1/rooms` | `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `PATCH /:id/status`, `PATCH /bulk-status`, `DELETE /:id` |
| `/api/v1/guests` | `GET /`, `POST /`, `GET /:id` (with stay/reservation/invoice/payment history), `PATCH /:id`, `DELETE /:id` |
| `/api/v1/reservations` | `GET /availability`, `GET /calendar`, `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `PATCH /:id/cancel` |
| `/api/v1/stays` | `GET /`, `GET /:id`, `POST /check-in`, `POST /check-out` |
| `/api/v1/housekeeping` | `GET /`, `POST /`, `PATCH /:id` |
| `/api/v1/maintenance` | `GET /`, `POST /`, `PATCH /:id` |
| `/api/v1/invoices` | `GET /`, `POST /`, `GET /:id`, `POST /:id/items`, `PATCH /:id/discount` |
| `/api/v1/payments` | `GET /`, `POST /`, `PATCH /:id/refund` |
| `/api/v1/services` | `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/api/v1/reports` | `GET /dashboard`, `GET /analytics` |
| `/api/v1/notifications` | `GET /`, `PATCH /:id/read`, `PATCH /read-all` |
| `/health`, `/api/health`, `/api/v1/health` | Service liveness, DB status, Socket.IO status |
