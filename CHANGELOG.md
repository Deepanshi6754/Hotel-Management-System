# Changelog

## HotelEase HMS Platform

### Added
- Multi-tenant Hotel Management System (`Hotel`, `RoomType`, `Room`, `Guest`, `Reservation`, `Stay`, `HousekeepingTask`, `MaintenanceRequest`, `Service`, `Invoice`, `InvoiceItem`, `Payment`, `Notification`, `AuditLog`).
- 9-role RBAC system with 26 granular permissions (`rbacSeed.js`).
- Real-time availability engine, 14-day reservation calendar, transactional check-in/check-out, housekeeping turnover workflow, and critical maintenance room blocking.
- Server-side folio billing, tax/discount recalculation, partial payments, overpayment guards, and refunds.
- Executive Dashboard (`Dashboard.jsx`) with 7D/30D/90D revenue trends and live operational snapshots.
- Route-level `React.lazy()` code splitting across 21 protected routes and `AppErrorBoundary`.

### Security
- JWT handshake authentication and `hotelId` ownership verification in Socket.IO (`socket.js` & `useSocket.js`).
- Fail-fast production JWT secret validation (`env.js`), multi-origin `CORS_ORIGINS` allowlist, and `trust proxy` configuration (`app.js`).
- HttpOnly refresh-token rotation with reuse detection, CSRF header validation, and `hotelId` tenant isolation (`requireHotelTenant`).

### Fixed
- Resolved Redux slice key mismatches (`rooms`, `roomTypes`, `guests`, `reservations`, `invoices`, `payments`, `notifications`, `hotels`) across frontend pages.
- Wrapped `Input`, `Select`, and `Textarea` in `React.forwardRef` for `react-hook-form` compatibility.
- Aligned `InvoicePreview` and `InvoicesPage` with `Invoice` schema fields (`tax`, `amountPaid`, `issued`).

### Testing
- Verified frontend production build (`npm --prefix frontend run build`).
- Verified 15/15 automated end-to-end HMS integration checks (`test_hms_e2e.mjs`) against MongoDB, Express, Socket.IO, and Vite preview.
