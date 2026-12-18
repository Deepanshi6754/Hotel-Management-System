export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  HOTEL_OWNER: 'hotel_owner',
  GENERAL_MANAGER: 'general_manager',
  FRONT_DESK: 'front_desk',
  RESERVATION_MANAGER: 'reservation_manager',
  HOUSEKEEPING_MANAGER: 'housekeeping_manager',
  HOUSEKEEPING_STAFF: 'housekeeping_staff',
  ACCOUNTANT: 'accountant',
  MAINTENANCE_STAFF: 'maintenance_staff',
  CUSTOMER: 'customer',
};

export const ADMIN_ROLE_KEYS = [
  ROLES.SUPER_ADMIN,
  ROLES.HOTEL_OWNER,
  ROLES.GENERAL_MANAGER,
];

export const STAFF_ROLE_KEYS = [
  ROLES.FRONT_DESK,
  ROLES.RESERVATION_MANAGER,
  ROLES.HOUSEKEEPING_MANAGER,
  ROLES.HOUSEKEEPING_STAFF,
  ROLES.ACCOUNTANT,
  ROLES.MAINTENANCE_STAFF,
];

export const isAdminRole = (role) => ADMIN_ROLE_KEYS.includes(role);
export const isStaffRole = (role) => STAFF_ROLE_KEYS.includes(role);

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  hotel_owner: 'Hotel Owner',
  general_manager: 'General Manager',
  front_desk: 'Front Desk / Receptionist',
  reservation_manager: 'Reservation Manager',
  housekeeping_manager: 'Housekeeping Manager',
  housekeeping_staff: 'Housekeeping Staff',
  accountant: 'Accountant',
  maintenance_staff: 'Maintenance Staff',
  customer: 'Guest / Customer',
};
