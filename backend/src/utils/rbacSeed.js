import Permission from '../models/Permission.js';
import Role from '../models/Role.js';

export const BASE_PERMISSIONS = [
  { key: 'dashboard.view', module: 'dashboard', description: 'View hotel operations dashboard' },
  { key: 'users.view', module: 'users', description: 'View staff and user accounts' },
  { key: 'users.create', module: 'users', description: 'Create staff user accounts' },
  { key: 'users.update', module: 'users', description: 'Update staff user accounts' },
  { key: 'users.delete', module: 'users', description: 'Deactivate or remove user accounts' },
  { key: 'hotel.view', module: 'hotel', description: 'View hotel profile and settings' },
  { key: 'hotel.update', module: 'hotel', description: 'Update hotel profile, taxes, and settings' },
  { key: 'room.view', module: 'room', description: 'View room types, rooms, and live hotel grid' },
  { key: 'room.manage', module: 'room', description: 'Create, edit, and update room types and rooms' },
  { key: 'reservation.view', module: 'reservation', description: 'View reservations and availability calendar' },
  { key: 'reservation.create', module: 'reservation', description: 'Create new reservations' },
  { key: 'reservation.update', module: 'reservation', description: 'Modify reservations and check-in/check-out' },
  { key: 'reservation.cancel', module: 'reservation', description: 'Cancel reservations' },
  { key: 'guest.view', module: 'guest', description: 'View guest directory and stay history' },
  { key: 'guest.manage', module: 'guest', description: 'Create and update guest profiles' },
  { key: 'housekeeping.view', module: 'housekeeping', description: 'View housekeeping tasks and room readiness' },
  { key: 'housekeeping.update', module: 'housekeeping', description: 'Create, assign, and update housekeeping tasks' },
  { key: 'maintenance.view', module: 'maintenance', description: 'View maintenance requests' },
  { key: 'maintenance.manage', module: 'maintenance', description: 'Create, assign, and resolve maintenance requests' },
  { key: 'payment.view', module: 'payment', description: 'View invoices and payment history' },
  { key: 'payment.manage', module: 'payment', description: 'Record payments, discounts, and refunds' },
  { key: 'invoice.create', module: 'invoice', description: 'Create invoices and add service charges' },
  { key: 'service.manage', module: 'service', description: 'Manage hotel add-on service catalog' },
  { key: 'reports.view', module: 'reports', description: 'View hotel occupancy, revenue, and operational analytics' },
  { key: 'audit.view', module: 'audit', description: 'View hotel security and operational audit logs' },
  { key: 'profile.view', module: 'profile', description: 'View own profile' },
  { key: 'profile.update', module: 'profile', description: 'Update own profile' },
  { key: 'customer.portal', module: 'customer', description: 'Access customer guest portal' },
];

export const SYSTEM_ROLES = [
  {
    name: 'Super Admin',
    slug: 'super_admin',
    description: 'Platform-level access across all hotels.',
    permissions: BASE_PERMISSIONS.map((p) => p.key),
  },
  {
    name: 'Hotel Owner',
    slug: 'hotel_owner',
    description: 'Full ownership and management access across owned properties.',
    permissions: BASE_PERMISSIONS.map((p) => p.key),
  },
  {
    name: 'General Manager',
    slug: 'general_manager',
    description: 'Full day-to-day hotel operations management.',
    permissions: BASE_PERMISSIONS.filter((p) => !['users.delete', 'customer.portal'].includes(p.key)).map((p) => p.key),
  },
  {
    name: 'Front Desk / Receptionist',
    slug: 'front_desk',
    description: 'Check-in, check-out, guest profiles, room status, and billing.',
    permissions: [
      'dashboard.view',
      'hotel.view',
      'room.view',
      'room.manage',
      'reservation.view',
      'reservation.create',
      'reservation.update',
      'guest.view',
      'guest.manage',
      'housekeeping.view',
      'maintenance.view',
      'maintenance.manage',
      'payment.view',
      'payment.manage',
      'invoice.create',
      'profile.view',
      'profile.update',
    ],
  },
  {
    name: 'Reservation Manager',
    slug: 'reservation_manager',
    description: 'Manage room availability, bookings, calendar, and cancellations.',
    permissions: [
      'dashboard.view',
      'hotel.view',
      'room.view',
      'reservation.view',
      'reservation.create',
      'reservation.update',
      'reservation.cancel',
      'guest.view',
      'guest.manage',
      'reports.view',
      'profile.view',
      'profile.update',
    ],
  },
  {
    name: 'Housekeeping Manager',
    slug: 'housekeeping_manager',
    description: 'Assign cleaning tasks, inspect rooms, and track readiness.',
    permissions: [
      'dashboard.view',
      'room.view',
      'room.manage',
      'housekeeping.view',
      'housekeeping.update',
      'maintenance.view',
      'maintenance.manage',
      'reports.view',
      'profile.view',
      'profile.update',
    ],
  },
  {
    name: 'Housekeeping Staff',
    slug: 'housekeeping_staff',
    description: 'Complete assigned room cleaning tasks.',
    permissions: [
      'dashboard.view',
      'room.view',
      'housekeeping.view',
      'housekeeping.update',
      'maintenance.view',
      'maintenance.manage',
      'profile.view',
      'profile.update',
    ],
  },
  {
    name: 'Accountant',
    slug: 'accountant',
    description: 'Manage invoices, payments, taxes, and financial reports.',
    permissions: [
      'dashboard.view',
      'hotel.view',
      'reservation.view',
      'guest.view',
      'payment.view',
      'payment.manage',
      'invoice.create',
      'reports.view',
      'profile.view',
      'profile.update',
    ],
  },
  {
    name: 'Maintenance Staff',
    slug: 'maintenance_staff',
    description: 'Resolve room maintenance tickets and update repair status.',
    permissions: [
      'dashboard.view',
      'room.view',
      'maintenance.view',
      'maintenance.manage',
      'profile.view',
      'profile.update',
    ],
  },
  {
    name: 'Customer / Guest',
    slug: 'customer',
    description: 'Browse hotels/rooms, manage own reservations, active stays, services, invoices, and payments.',
    permissions: ['customer.portal', 'profile.view', 'profile.update'],
  },
];

export const getPermissionsForRole = (roleSlug) => {
  const found = SYSTEM_ROLES.find((r) => r.slug === roleSlug);
  return found ? [...found.permissions] : ['profile.view', 'profile.update'];
};

export const seedSystemRbac = async () => {
  await Promise.all(
    BASE_PERMISSIONS.map((perm) =>
      Permission.findOneAndUpdate(
        { key: perm.key },
        { $set: perm },
        { upsert: true, new: true }
      )
    )
  );

  await Promise.all(
    SYSTEM_ROLES.map((role) =>
      Role.findOneAndUpdate(
        { slug: role.slug, hotelId: null },
        { $set: { ...role, hotelId: null, isSystem: true } },
        { upsert: true, new: true }
      )
    )
  );
};
