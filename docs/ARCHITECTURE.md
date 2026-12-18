# HotelEase — System Architecture

## High-Level Layers
1. **Presentation Layer (`frontend/src/`)**: React 18 + Vite + Tailwind CSS v4 + Redux Toolkit (12 slices) + React Router DOM v7 (21 lazy-loaded protected routes).
2. **API & Security Layer (`backend/src/middleware/`)**: Helmet, CORS allowlist (`env.corsOrigins`), Express Rate Limit, `cookie-parser`, Joi request validation, `protect` (JWT), `requireHotelTenant`, `requirePermission`, and centralized `errorHandler`.
3. **Service & Transaction Layer (`backend/src/services/`)**: Encapsulates all business rules (availability overlap checks, server-side pricing/tax calculation, transactional check-in/check-out, payment/refund balance recalculation, and critical maintenance room blocking).
4. **Data Layer (`backend/src/models/`)**: 18 Mongoose schemas backed by MongoDB with compound indexes and `hotelId` tenant scoping.
5. **Real-Time Layer (`backend/src/sockets/socket.js`)**: Socket.IO server with JWT handshake verification (`ioInstance.use`) and `hotelId` authorization on `join:hotel`.

## Security & Session Architecture
- Access tokens are short-lived JWTs stored in memory (`api.js`), never `localStorage`.
- Refresh tokens are opaque random secrets hashed with SHA-256 in `Session` and transmitted in `httpOnly` cookies scoped to `/api/v1/auth`, rotated on every refresh with reuse detection.
- Refresh and logout routes enforce double-submit CSRF verification (`verifyCsrfHeader`).
