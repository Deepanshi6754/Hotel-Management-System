import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from '../components/common/ProtectedRoute';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import { getPanelBasePath, getPanelDashboardRoute, ROUTES } from '../constants/routes';
import { ADMIN_ROLE_KEYS, STAFF_ROLE_KEYS } from '../constants/roles';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';

// Dedicated Admin & Staff Dashboards + Pages
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const RolesPermissionsPage = lazy(() => import('../pages/admin/RolesPermissionsPage'));
const AuditLogsPage = lazy(() => import('../pages/admin/AuditLogsPage'));
const StaffDashboardPage = lazy(() => import('../pages/staff/StaffDashboardPage'));

// Shared Operational Pages mounted inside separate /admin/* and /staff/* layouts
const ProfilePage = lazy(() => import('../pages/profile/ProfilePage'));
const ChangePasswordPage = lazy(() => import('../pages/profile/ChangePasswordPage'));
const HotelProfilePage = lazy(() => import('../pages/hotel/HotelProfilePage'));
const RoomTypesPage = lazy(() => import('../pages/rooms/RoomTypesPage'));
const RoomsPage = lazy(() => import('../pages/rooms/RoomsPage'));
const RoomDetailsPage = lazy(() => import('../pages/rooms/RoomDetailsPage'));
const GuestsPage = lazy(() => import('../pages/guests/GuestsPage'));
const GuestDetailsPage = lazy(() => import('../pages/guests/GuestDetailsPage'));
const ReservationsPage = lazy(() => import('../pages/reservations/ReservationsPage'));
const ReservationCalendarPage = lazy(() => import('../pages/reservations/ReservationCalendarPage'));
const ReservationDetailsPage = lazy(() => import('../pages/reservations/ReservationDetailsPage'));
const CheckInPage = lazy(() => import('../pages/frontdesk/CheckInPage'));
const CheckOutPage = lazy(() => import('../pages/frontdesk/CheckOutPage'));
const HousekeepingPage = lazy(() => import('../pages/operations/HousekeepingPage'));
const MaintenancePage = lazy(() => import('../pages/operations/MaintenancePage'));
const InvoicesPage = lazy(() => import('../pages/billing/InvoicesPage'));
const PaymentsPage = lazy(() => import('../pages/billing/PaymentsPage'));
const ServicesPage = lazy(() => import('../pages/billing/ServicesPage'));
const ReportsPage = lazy(() => import('../pages/reports/ReportsPage'));
const NotificationsPage = lazy(() => import('../pages/notifications/NotificationsPage'));
const StaffPage = lazy(() => import('../pages/staff/StaffPage'));

// Customer Portal lazy routes
const CustomerDashboardPage = lazy(() => import('../pages/customer/CustomerDashboardPage'));
const CustomerRoomsPage = lazy(() => import('../pages/customer/CustomerRoomsPage'));
const CustomerRoomDetailsPage = lazy(() => import('../pages/customer/CustomerRoomDetailsPage'));
const CustomerBookingsPage = lazy(() => import('../pages/customer/CustomerBookingsPage'));
const CustomerBookingDetailsPage = lazy(() => import('../pages/customer/CustomerBookingDetailsPage'));
const CustomerActiveStayPage = lazy(() => import('../pages/customer/CustomerActiveStayPage'));
const CustomerServicesPage = lazy(() => import('../pages/customer/CustomerServicesPage'));
const CustomerInvoicesPage = lazy(() => import('../pages/customer/CustomerInvoicesPage'));
const CustomerPaymentsPage = lazy(() => import('../pages/customer/CustomerPaymentsPage'));
const CustomerNotificationsPage = lazy(() => import('../pages/customer/CustomerNotificationsPage'));

const RouteFallback = () => (
  <div className="p-4 sm:p-6">
    <LoadingSkeleton rows={5} />
  </div>
);

function RoleDashboardRedirect() {
  const { user } = useSelector((state) => state.auth);
  return <Navigate to={getPanelDashboardRoute(user?.role)} replace />;
}

function RolePanelRedirect({ adminPath, staffPath, paramName }) {
  const { user } = useSelector((state) => state.auth);
  const params = useParams();
  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;
  if (user.role === 'customer') return <Navigate to={ROUTES.CUSTOMER_DASHBOARD} replace />;

  const base = getPanelBasePath(user.role);
  const template = base === '/admin' ? adminPath : staffPath || adminPath;
  const resolved = paramName && params[paramName] ? template.replace(`:${paramName}`, params[paramName]) : template;
  return <Navigate to={resolved} replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
            <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />
          </Route>

          {/* Customer Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
            <Route element={<CustomerLayout />}>
              <Route path={ROUTES.CUSTOMER_ROOT} element={<Navigate to={ROUTES.CUSTOMER_DASHBOARD} replace />} />
              <Route path={ROUTES.CUSTOMER_DASHBOARD} element={<CustomerDashboardPage />} />
              <Route path={ROUTES.CUSTOMER_ROOMS} element={<CustomerRoomsPage />} />
              <Route path={ROUTES.CUSTOMER_ROOM_DETAILS} element={<CustomerRoomDetailsPage />} />
              <Route path={ROUTES.CUSTOMER_BOOKINGS} element={<CustomerBookingsPage />} />
              <Route path={ROUTES.CUSTOMER_BOOKING_DETAILS} element={<CustomerBookingDetailsPage />} />
              <Route path={ROUTES.CUSTOMER_STAY} element={<CustomerActiveStayPage />} />
              <Route path={ROUTES.CUSTOMER_SERVICES} element={<CustomerServicesPage />} />
              <Route path={ROUTES.CUSTOMER_INVOICES} element={<CustomerInvoicesPage />} />
              <Route path={ROUTES.CUSTOMER_PAYMENTS} element={<CustomerPaymentsPage />} />
              <Route path={ROUTES.CUSTOMER_NOTIFICATIONS} element={<CustomerNotificationsPage />} />
              <Route path={ROUTES.CUSTOMER_PROFILE} element={<ProfilePage />} />
              <Route path="/customer/change-password" element={<ChangePasswordPage />} />
            </Route>
          </Route>

          {/* ADMIN PANEL ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={ADMIN_ROLE_KEYS} />}>
            <Route element={<DashboardLayout />}>
              <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
              <Route path={ROUTES.ADMIN_PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.ADMIN_CHANGE_PASSWORD} element={<ChangePasswordPage />} />
              <Route path={ROUTES.ADMIN_NOTIFICATIONS} element={<NotificationsPage />} />

              <Route element={<ProtectedRoute requiredPermission="users.view" />}>
                <Route path={ROUTES.ADMIN_STAFF} element={<StaffPage />} />
                <Route path={ROUTES.ADMIN_ROLES} element={<RolesPermissionsPage />} />
                <Route path={ROUTES.ADMIN_PERMISSIONS} element={<RolesPermissionsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="hotel.view" />}>
                <Route path={ROUTES.ADMIN_HOTELS} element={<HotelProfilePage />} />
              </Route>
              <Route element={<ProtectedRoute requiredPermission="hotel.update" />}>
                <Route path={ROUTES.ADMIN_SETTINGS} element={<HotelProfilePage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="room.view" />}>
                <Route path={ROUTES.ADMIN_ROOM_TYPES} element={<RoomTypesPage />} />
                <Route path={ROUTES.ADMIN_ROOMS} element={<RoomsPage />} />
                <Route path={ROUTES.ADMIN_ROOM_DETAILS} element={<RoomDetailsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="guest.view" />}>
                <Route path={ROUTES.ADMIN_GUESTS} element={<GuestsPage />} />
                <Route path={ROUTES.ADMIN_GUEST_DETAILS} element={<GuestDetailsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="reservation.view" />}>
                <Route path={ROUTES.ADMIN_RESERVATIONS} element={<ReservationsPage />} />
                <Route path={ROUTES.ADMIN_RESERVATIONS_CALENDAR} element={<ReservationCalendarPage />} />
                <Route path={ROUTES.ADMIN_RESERVATION_DETAILS} element={<ReservationDetailsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="housekeeping.view" />}>
                <Route path={ROUTES.ADMIN_HOUSEKEEPING} element={<HousekeepingPage />} />
              </Route>
              <Route element={<ProtectedRoute requiredPermission="maintenance.view" />}>
                <Route path={ROUTES.ADMIN_MAINTENANCE} element={<MaintenancePage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="payment.view" />}>
                <Route path={ROUTES.ADMIN_INVOICES} element={<InvoicesPage />} />
                <Route path={ROUTES.ADMIN_PAYMENTS} element={<PaymentsPage />} />
                <Route path={ROUTES.ADMIN_SERVICES} element={<ServicesPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="reports.view" />}>
                <Route path={ROUTES.ADMIN_REPORTS} element={<ReportsPage />} />
              </Route>
              <Route element={<ProtectedRoute requiredPermission="audit.view" />}>
                <Route path={ROUTES.ADMIN_AUDIT_LOGS} element={<AuditLogsPage />} />
              </Route>
            </Route>
          </Route>

          {/* STAFF PANEL ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={STAFF_ROLE_KEYS} />}>
            <Route element={<DashboardLayout />}>
              <Route path={ROUTES.STAFF_DASHBOARD} element={<StaffDashboardPage />} />
              <Route path={ROUTES.STAFF_PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.STAFF_CHANGE_PASSWORD} element={<ChangePasswordPage />} />
              <Route path={ROUTES.STAFF_NOTIFICATIONS} element={<NotificationsPage />} />

              <Route element={<ProtectedRoute requiredPermission="room.view" />}>
                <Route path={ROUTES.STAFF_ROOMS} element={<RoomsPage />} />
                <Route path={ROUTES.STAFF_ROOM_DETAILS} element={<RoomDetailsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="guest.view" />}>
                <Route path={ROUTES.STAFF_GUESTS} element={<GuestsPage />} />
                <Route path={ROUTES.STAFF_GUEST_DETAILS} element={<GuestDetailsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="reservation.view" />}>
                <Route path={ROUTES.STAFF_RESERVATIONS} element={<ReservationsPage />} />
                <Route path={ROUTES.STAFF_CALENDAR} element={<ReservationCalendarPage />} />
                <Route path={ROUTES.STAFF_RESERVATION_DETAILS} element={<ReservationDetailsPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="reservation.update" />}>
                <Route path={ROUTES.STAFF_CHECK_IN} element={<CheckInPage />} />
                <Route path={ROUTES.STAFF_CHECK_OUT} element={<CheckOutPage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="housekeeping.view" />}>
                <Route path={ROUTES.STAFF_HOUSEKEEPING} element={<HousekeepingPage />} />
              </Route>
              <Route element={<ProtectedRoute requiredPermission="maintenance.view" />}>
                <Route path={ROUTES.STAFF_MAINTENANCE} element={<MaintenancePage />} />
              </Route>

              <Route element={<ProtectedRoute requiredPermission="payment.view" />}>
                <Route path={ROUTES.STAFF_INVOICES} element={<InvoicesPage />} />
                <Route path={ROUTES.STAFF_PAYMENTS} element={<PaymentsPage />} />
                <Route path={ROUTES.STAFF_SERVICES} element={<ServicesPage />} />
              </Route>
            </Route>
          </Route>

          {/* Unauthorized & Legacy Compatibility Redirects */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
            </Route>
          </Route>

          <Route path={ROUTES.DASHBOARD} element={<RoleDashboardRedirect />} />
          <Route path={ROUTES.HOTEL} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_HOTELS} staffPath={ROUTES.STAFF_DASHBOARD} />} />
          <Route path={ROUTES.HOTEL_SETTINGS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_SETTINGS} staffPath={ROUTES.STAFF_DASHBOARD} />} />
          <Route path={ROUTES.STAFF} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_STAFF} staffPath={ROUTES.STAFF_DASHBOARD} />} />
          <Route path={ROUTES.REPORTS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_REPORTS} staffPath={ROUTES.STAFF_DASHBOARD} />} />
          <Route path={ROUTES.AUDIT_LOGS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_AUDIT_LOGS} staffPath={ROUTES.STAFF_DASHBOARD} />} />
          <Route path={ROUTES.ROOM_TYPES} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_ROOM_TYPES} staffPath={ROUTES.STAFF_ROOMS} />} />
          <Route path={ROUTES.ROOMS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_ROOMS} staffPath={ROUTES.STAFF_ROOMS} />} />
          <Route path={ROUTES.ROOM_DETAILS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_ROOM_DETAILS} staffPath={ROUTES.STAFF_ROOM_DETAILS} paramName="roomId" />} />
          <Route path={ROUTES.GUESTS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_GUESTS} staffPath={ROUTES.STAFF_GUESTS} />} />
          <Route path={ROUTES.GUEST_DETAILS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_GUEST_DETAILS} staffPath={ROUTES.STAFF_GUEST_DETAILS} paramName="guestId" />} />
          <Route path={ROUTES.RESERVATIONS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_RESERVATIONS} staffPath={ROUTES.STAFF_RESERVATIONS} />} />
          <Route path={ROUTES.RESERVATIONS_CALENDAR} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_RESERVATIONS_CALENDAR} staffPath={ROUTES.STAFF_CALENDAR} />} />
          <Route path={ROUTES.RESERVATION_DETAILS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_RESERVATION_DETAILS} staffPath={ROUTES.STAFF_RESERVATION_DETAILS} paramName="reservationId" />} />
          <Route path={ROUTES.CHECK_IN} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_RESERVATIONS} staffPath={ROUTES.STAFF_CHECK_IN} />} />
          <Route path={ROUTES.CHECK_OUT} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_RESERVATIONS} staffPath={ROUTES.STAFF_CHECK_OUT} />} />
          <Route path={ROUTES.HOUSEKEEPING} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_HOUSEKEEPING} staffPath={ROUTES.STAFF_HOUSEKEEPING} />} />
          <Route path={ROUTES.MAINTENANCE} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_MAINTENANCE} staffPath={ROUTES.STAFF_MAINTENANCE} />} />
          <Route path={ROUTES.SERVICES} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_SERVICES} staffPath={ROUTES.STAFF_SERVICES} />} />
          <Route path={ROUTES.INVOICES} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_INVOICES} staffPath={ROUTES.STAFF_INVOICES} />} />
          <Route path={ROUTES.PAYMENTS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_PAYMENTS} staffPath={ROUTES.STAFF_PAYMENTS} />} />
          <Route path={ROUTES.NOTIFICATIONS} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_NOTIFICATIONS} staffPath={ROUTES.STAFF_NOTIFICATIONS} />} />
          <Route path={ROUTES.PROFILE} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_PROFILE} staffPath={ROUTES.STAFF_PROFILE} />} />
          <Route path={ROUTES.CHANGE_PASSWORD} element={<RolePanelRedirect adminPath={ROUTES.ADMIN_CHANGE_PASSWORD} staffPath={ROUTES.STAFF_CHANGE_PASSWORD} />} />

          <Route path="/" element={<RoleDashboardRedirect />} />
          <Route path="*" element={<RoleDashboardRedirect />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
