import { isAdminRole } from './roles';

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  UNAUTHORIZED: '/unauthorized',

  // Admin Panel Routes
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_STAFF: '/admin/staff',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_PERMISSIONS: '/admin/permissions',
  ADMIN_HOTELS: '/admin/hotels',
  ADMIN_ROOM_TYPES: '/admin/room-types',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_ROOM_DETAILS: '/admin/rooms/:roomId',
  ADMIN_GUESTS: '/admin/guests',
  ADMIN_GUEST_DETAILS: '/admin/guests/:guestId',
  ADMIN_RESERVATIONS: '/admin/reservations',
  ADMIN_RESERVATIONS_CALENDAR: '/admin/reservations/calendar',
  ADMIN_RESERVATION_DETAILS: '/admin/reservations/:reservationId',
  ADMIN_HOUSEKEEPING: '/admin/housekeeping',
  ADMIN_MAINTENANCE: '/admin/maintenance',
  ADMIN_SERVICES: '/admin/services',
  ADMIN_INVOICES: '/admin/invoices',
  ADMIN_PAYMENTS: '/admin/payments',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_NOTIFICATIONS: '/admin/notifications',
  ADMIN_AUDIT_LOGS: '/admin/audit-logs',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_PROFILE: '/admin/profile',
  ADMIN_CHANGE_PASSWORD: '/admin/change-password',

  // Staff Panel Routes
  STAFF_DASHBOARD: '/staff/dashboard',
  STAFF_ROOMS: '/staff/rooms',
  STAFF_ROOM_DETAILS: '/staff/rooms/:roomId',
  STAFF_GUESTS: '/staff/guests',
  STAFF_GUEST_DETAILS: '/staff/guests/:guestId',
  STAFF_RESERVATIONS: '/staff/reservations',
  STAFF_RESERVATION_DETAILS: '/staff/reservations/:reservationId',
  STAFF_CALENDAR: '/staff/calendar',
  STAFF_CHECK_IN: '/staff/check-in',
  STAFF_CHECK_OUT: '/staff/check-out',
  STAFF_HOUSEKEEPING: '/staff/housekeeping',
  STAFF_MAINTENANCE: '/staff/maintenance',
  STAFF_SERVICES: '/staff/services',
  STAFF_INVOICES: '/staff/invoices',
  STAFF_PAYMENTS: '/staff/payments',
  STAFF_NOTIFICATIONS: '/staff/notifications',
  STAFF_PROFILE: '/staff/profile',
  STAFF_CHANGE_PASSWORD: '/staff/change-password',

  // Legacy / Shared Aliases (kept compatible)
  DASHBOARD: '/dashboard',
  HOTEL: '/hotel',
  HOTEL_SETTINGS: '/hotel/settings',
  ROOM_TYPES: '/room-types',
  ROOMS: '/rooms',
  ROOM_DETAILS: '/rooms/:roomId',
  GUESTS: '/guests',
  GUEST_DETAILS: '/guests/:guestId',
  RESERVATIONS: '/reservations',
  RESERVATIONS_CALENDAR: '/reservations/calendar',
  RESERVATION_DETAILS: '/reservations/:reservationId',
  CHECK_IN: '/check-in',
  CHECK_OUT: '/check-out',
  HOUSEKEEPING: '/housekeeping',
  MAINTENANCE: '/maintenance',
  INVOICES: '/invoices',
  PAYMENTS: '/payments',
  SERVICES: '/services',
  REPORTS: '/reports',
  NOTIFICATIONS: '/notifications',
  STAFF: '/staff',
  AUDIT_LOGS: '/audit-logs',
  PROFILE: '/profile',
  CHANGE_PASSWORD: '/change-password',

  // Customer Portal
  CUSTOMER_ROOT: '/customer',
  CUSTOMER_DASHBOARD: '/customer/dashboard',
  CUSTOMER_ROOMS: '/customer/rooms',
  CUSTOMER_ROOM_DETAILS: '/customer/rooms/:id',
  CUSTOMER_BOOKINGS: '/customer/bookings',
  CUSTOMER_BOOKING_DETAILS: '/customer/bookings/:id',
  CUSTOMER_STAY: '/customer/stay',
  CUSTOMER_SERVICES: '/customer/services',
  CUSTOMER_INVOICES: '/customer/invoices',
  CUSTOMER_PAYMENTS: '/customer/payments',
  CUSTOMER_NOTIFICATIONS: '/customer/notifications',
  CUSTOMER_PROFILE: '/customer/profile',
};

export const getPanelBasePath = (role) => {
  if (role === 'customer') return '/customer';
  return isAdminRole(role) ? '/admin' : '/staff';
};

export const getPanelDashboardRoute = (role) => {
  if (role === 'customer') return ROUTES.CUSTOMER_DASHBOARD;
  return isAdminRole(role) ? ROUTES.ADMIN_DASHBOARD : ROUTES.STAFF_DASHBOARD;
};

export const getPanelRoute = (role, suffix) => {
  const cleanSuffix = suffix.startsWith('/') ? suffix : `/${suffix}`;
  return `${getPanelBasePath(role)}${cleanSuffix}`;
};
