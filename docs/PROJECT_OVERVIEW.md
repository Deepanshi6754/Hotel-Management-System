# HotelEase — Project Overview

**HotelEase** (*"Everything your hotel needs. One intelligent platform."*) is a multi-tenant MERN SaaS Hotel Management System built to centralize hotel operations on a single platform.

## Core Problem Solved
Hotels often rely on disconnected spreadsheets or legacy desktop tools for room inventory, reservations, front-desk check-in/out, housekeeping coordination, engineering defects, and guest billing. HotelEase unifies these workflows with real-time state updates and strict property-level tenant isolation.

## Key Capabilities
- **Multi-Property SaaS**: Multiple hotels operate on one platform with server-enforced `hotelId` isolation and multi-property switching for owners/admins.
- **Role-Based Operations**: 9 hospitality roles and 26 granular permissions tailor access for Owners, General Managers, Front Desk, Reservation Managers, Housekeeping, Accountants, and Maintenance Staff.
- **Full Stay Lifecycle**: Availability check → Reservation (overlap-protected) → Transactional Check-In → Folio Charges & Payments → Transactional Check-Out → Auto-dispatched Housekeeping Turnover → Room Ready.
- **Real-Time Sync**: Authenticated Socket.IO rooms (`hotel:<hotelId>`) broadcast live room, reservation, housekeeping, maintenance, and notification updates.
