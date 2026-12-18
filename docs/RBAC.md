# HotelEase — RBAC & Permission Matrix

Defined in `backend/src/utils/rbacSeed.js` (**9 roles**, **26 permissions**).

## System Roles
1. `super_admin` — All 26 permissions (platform-wide bypass)
2. `hotel_owner` — All 26 permissions within owned properties
3. `general_manager` — All permissions except `users.delete`
4. `front_desk` — `dashboard.view`, `hotel.view`, `room.view`, `room.manage`, `reservation.view/create/update`, `guest.view/manage`, `housekeeping.view`, `maintenance.view/manage`, `payment.view/manage`, `invoice.create`, `profile.view/update`
5. `reservation_manager` — `dashboard.view`, `hotel.view`, `room.view`, `reservation.view/create/update/cancel`, `guest.view/manage`, `reports.view`, `profile.view/update`
6. `housekeeping_manager` — `dashboard.view`, `room.view`, `room.manage`, `housekeeping.view/update`, `maintenance.view/manage`, `reports.view`, `profile.view/update`
7. `housekeeping_staff` — `dashboard.view`, `room.view`, `housekeeping.view/update`, `maintenance.view/manage`, `profile.view/update`
8. `accountant` — `dashboard.view`, `hotel.view`, `reservation.view`, `guest.view`, `payment.view/manage`, `invoice.create`, `reports.view`, `profile.view/update`
9. `maintenance_staff` — `dashboard.view`, `room.view`, `maintenance.view/manage`, `profile.view/update`
