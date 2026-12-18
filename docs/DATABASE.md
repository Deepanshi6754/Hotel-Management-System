# HotelEase — Database Schema Overview

MongoDB + Mongoose schemas located in `backend/src/models/`:

- **Core & Auth**: `Hotel`, `User` (`hotelId`, `hotelIds`, `role`, `roleRef`), `Role`, `Permission`, `Session`, `AuditLog`
- **Inventory**: `RoomType` (`hotelId`, `basePrice`, `maxAdults`, `maxChildren`, `bedType`), `Room` (`hotelId`, `roomNumber` unique per hotel, `roomTypeId`, `status`, `housekeepingStatus`, `maintenanceStatus`, `currentGuest`, `currentReservation`)
- **Guests & Bookings**: `Guest`, `Reservation` (`reservationNumber`, `checkInDate`, `checkOutDate`, `nights`, `rate`, `discount`, `taxes`, `totalAmount`, `reservationStatus`, `paymentStatus`), `Stay`
- **Operations**: `HousekeepingTask` (`daily_cleaning`, `checkout_cleaning`, `deep_clean`, `inspection`, `turndown`), `MaintenanceRequest` (`plumbing`, `electrical`, `ac`, `furniture`, `appliance`, `other`; `priority`: `low`–`critical`)
- **Billing & Alerts**: `Service`, `Invoice` (`subtotal`, `discount`, `taxRate`, `tax`, `totalAmount`, `amountPaid`, `balanceDue`, `status`), `InvoiceItem`, `Payment` (`cash`, `card`, `upi`, `bank_transfer`, `online`, `status`), `Notification`
