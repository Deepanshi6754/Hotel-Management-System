import {
  LayoutDashboard,
  Building2,
  BedDouble,
  DoorOpen,
  Users,
  CalendarDays,
  CalendarRange,
  LogIn,
  LogOut,
  Sparkles,
  Wrench,
  FileText,
  CreditCard,
  ConciergeBell,
  BarChart3,
  UserCog,
  KeyRound,
  ShieldCheck,
  UserCheck,
  Settings,
} from 'lucide-react';
import { ROUTES } from './routes';

export const ADMIN_NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard, permission: 'dashboard.view' },
    ],
  },
  {
    title: 'Management',
    items: [
      { label: 'Staff Management', to: ROUTES.ADMIN_STAFF, icon: UserCog, permission: 'users.view' },
      { label: 'Roles & Permissions', to: ROUTES.ADMIN_ROLES, icon: KeyRound, permission: 'users.view' },
      { label: 'Hotel Management', to: ROUTES.ADMIN_HOTELS, icon: Building2, permission: 'hotel.view' },
      { label: 'Settings', to: ROUTES.ADMIN_SETTINGS, icon: Settings, permission: 'hotel.update' },
    ],
  },
  {
    title: 'Property & Guests',
    items: [
      { label: 'Rooms', to: ROUTES.ADMIN_ROOMS, icon: DoorOpen, permission: 'room.view' },
      { label: 'Room Types', to: ROUTES.ADMIN_ROOM_TYPES, icon: BedDouble, permission: 'room.view' },
      { label: 'Guests', to: ROUTES.ADMIN_GUESTS, icon: Users, permission: 'guest.view' },
      { label: 'Reservations', to: ROUTES.ADMIN_RESERVATIONS, icon: CalendarDays, permission: 'reservation.view' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Housekeeping', to: ROUTES.ADMIN_HOUSEKEEPING, icon: Sparkles, permission: 'housekeeping.view' },
      { label: 'Maintenance', to: ROUTES.ADMIN_MAINTENANCE, icon: Wrench, permission: 'maintenance.view' },
      { label: 'Services', to: ROUTES.ADMIN_SERVICES, icon: ConciergeBell, permission: 'payment.view' },
    ],
  },
  {
    title: 'Finance & Governance',
    items: [
      { label: 'Invoices', to: ROUTES.ADMIN_INVOICES, icon: FileText, permission: 'payment.view' },
      { label: 'Payments', to: ROUTES.ADMIN_PAYMENTS, icon: CreditCard, permission: 'payment.view' },
      { label: 'Reports', to: ROUTES.ADMIN_REPORTS, icon: BarChart3, permission: 'reports.view' },
      { label: 'Audit Logs', to: ROUTES.ADMIN_AUDIT_LOGS, icon: ShieldCheck, permission: 'audit.view' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Profile', to: ROUTES.ADMIN_PROFILE, icon: UserCheck, permission: 'profile.view' },
    ],
  },
];

export const STAFF_NAV_GROUPS = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', to: ROUTES.STAFF_DASHBOARD, icon: LayoutDashboard, permission: 'dashboard.view' },
    ],
  },
  {
    title: 'Front Office',
    items: [
      { label: 'Rooms', to: ROUTES.STAFF_ROOMS, icon: DoorOpen, permission: 'room.view' },
      { label: 'Guests', to: ROUTES.STAFF_GUESTS, icon: Users, permission: 'guest.view' },
      { label: 'Reservations', to: ROUTES.STAFF_RESERVATIONS, icon: CalendarDays, permission: 'reservation.view' },
      { label: 'Calendar', to: ROUTES.STAFF_CALENDAR, icon: CalendarRange, permission: 'reservation.view' },
      { label: 'Check-In', to: ROUTES.STAFF_CHECK_IN, icon: LogIn, permission: 'reservation.update' },
      { label: 'Check-Out', to: ROUTES.STAFF_CHECK_OUT, icon: LogOut, permission: 'reservation.update' },
    ],
  },
  {
    title: 'Property Care',
    items: [
      { label: 'Housekeeping', to: ROUTES.STAFF_HOUSEKEEPING, icon: Sparkles, permission: 'housekeeping.view' },
      { label: 'Maintenance', to: ROUTES.STAFF_MAINTENANCE, icon: Wrench, permission: 'maintenance.view' },
      { label: 'Services', to: ROUTES.STAFF_SERVICES, icon: ConciergeBell, permission: 'payment.view' },
    ],
  },
  {
    title: 'Billing',
    items: [
      { label: 'Invoices', to: ROUTES.STAFF_INVOICES, icon: FileText, permission: 'payment.view' },
      { label: 'Payments', to: ROUTES.STAFF_PAYMENTS, icon: CreditCard, permission: 'payment.view' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Profile', to: ROUTES.STAFF_PROFILE, icon: UserCheck, permission: 'profile.view' },
    ],
  },
];

export function hasNavAccess(user, permission) {
  if (!permission) return true;
  if (user?.role === 'super_admin') return true;
  return (user?.permissions || []).includes(permission);
}
