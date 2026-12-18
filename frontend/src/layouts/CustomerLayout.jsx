import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Hotel,
  ConciergeBell,
  FileText,
  CreditCard,
  Bell,
  UserCircle,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { logout } from '../redux/authSlice';
import {
  fetchCustomerNotifications,
  pushCustomerNotificationRealtime,
} from '../redux/customerSlice';
import { useSocket } from '../hooks/useSocket';
import { ROUTES } from '../constants/routes';
import { BRAND } from '../constants/brand';
import Footer from '../components/layout/Footer';

const TOP_NAV_ITEMS = [
  { label: 'Overview', to: ROUTES.CUSTOMER_DASHBOARD, icon: LayoutDashboard },
  { label: 'Browse Rooms', to: ROUTES.CUSTOMER_ROOMS, icon: BedDouble },
  { label: 'My Bookings', to: ROUTES.CUSTOMER_BOOKINGS, icon: CalendarCheck },
  { label: 'Active Stay', to: ROUTES.CUSTOMER_STAY, icon: Hotel },
  { label: 'Services', to: ROUTES.CUSTOMER_SERVICES, icon: ConciergeBell },
  { label: 'Invoices', to: ROUTES.CUSTOMER_INVOICES, icon: FileText },
  { label: 'Payments', to: ROUTES.CUSTOMER_PAYMENTS, icon: CreditCard },
];

const DRAWER_EXTRA_ITEMS = [
  { label: 'Notifications', to: ROUTES.CUSTOMER_NOTIFICATIONS, icon: Bell },
  { label: 'My Profile', to: ROUTES.CUSTOMER_PROFILE, icon: UserCircle },
];

export default function CustomerLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.customer);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'customer') {
      dispatch(fetchCustomerNotifications({ limit: 30 }));
    }
  }, [dispatch, isAuthenticated, user?.role]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useSocket({
    enabled: Boolean(isAuthenticated && user?.role === 'customer'),
    events: {
      'notification:new': (notif) => dispatch(pushCustomerNotificationRealtime(notif)),
    },
  });

  const handleLogout = async () => {
    setAccountOpen(false);
    setDrawerOpen(false);
    await dispatch(logout());
    toast.success('Signed out');
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F1] text-[#1E293B]">
      {/* Mobile Slide Navigation Drawer (< lg) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1E36]/55 backdrop-blur-[1px] lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Guest mobile navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0F1E36] text-[#F8F6F1] transition-transform duration-200 lg:hidden ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C89B3C]/40 bg-[#C89B3C] font-display text-sm font-bold text-[#0F1E36]">
              HE
            </div>
            <div>
              <p className="font-display text-base font-semibold text-white">{BRAND.shortName}</p>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#C89B3C] uppercase">
                Guest Concierge
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {[...TOP_NAV_ITEMS, ...DRAWER_EXTRA_ITEMS].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/12 text-white shadow-[inset_3px_0_0_#C89B3C]'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-[#C89B3C]" />
                  {item.label}
                </span>
                {item.to === ROUTES.CUSTOMER_NOTIFICATIONS && unreadCount > 0 && (
                  <span className="rounded-full bg-[#C89B3C] px-2 py-0.5 text-[10px] font-bold text-[#0F1E36]">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/12"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Luxury Resort Horizontal Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E1D6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] p-2 text-[#0F1E36] hover:border-[#C89B3C] lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <Link to={ROUTES.CUSTOMER_DASHBOARD} className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F1E36] font-display text-sm font-bold text-[#C89B3C] shadow-xs">
                HE
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-semibold tracking-tight text-[#0F1E36] sm:text-lg">
                  {BRAND.shortName}
                </p>
                <p className="hidden text-[10px] font-semibold tracking-[0.16em] text-[#A47C25] uppercase sm:block">
                  Grand Stays Collection
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Horizontal Navigation */}
          <nav aria-label="Guest portal navigation" className="hidden items-center gap-1 lg:flex">
            {TOP_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#0F1E36] text-[#F8F6F1] shadow-xs'
                      : 'text-[#475569] hover:bg-[#F5F1E8] hover:text-[#0F1E36]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Guest Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              to={ROUTES.CUSTOMER_ROOMS}
              className="hidden items-center gap-1.5 rounded-xl border border-[#EAD8AD] bg-[#FAF3E1] px-3 py-1.5 text-xs font-semibold text-[#8F681B] transition-colors hover:bg-[#F4E6C3] xl:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C89B3C]" />
              Reserve a Stay
            </Link>

            <Link
              to={ROUTES.CUSTOMER_NOTIFICATIONS}
              className="relative rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] p-2 text-[#0F1E36] transition-colors hover:border-[#C89B3C]"
              aria-label="Guest notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C89B3C] px-1 text-[10px] font-bold text-[#0F1E36]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {user && (
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-label="Open guest account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  className="flex items-center gap-2 rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] px-2 py-1 text-xs font-semibold text-[#0F1E36] transition-colors hover:border-[#C89B3C] sm:px-2.5 sm:py-1.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F1E36] text-xs font-bold text-[#C89B3C]">
                    {user.name?.charAt(0)?.toUpperCase() || 'G'}
                  </span>
                  <span className="hidden max-w-[120px] truncate sm:inline">{user.name}</span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:inline" />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-40 mt-2 w-52 rounded-2xl border border-[#E6E1D6] bg-white p-1.5 shadow-[0_16px_40px_rgba(15,30,54,0.14)]"
                  >
                    <div className="border-b border-[#F2EFE8] px-3 py-2">
                      <p className="truncate text-xs font-semibold text-[#0F1E36]">{user.name}</p>
                      <p className="truncate text-[11px] text-[#64748B]">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to={ROUTES.CUSTOMER_PROFILE}
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#0F1E36] hover:bg-[#FAF7F0]"
                      >
                        <UserCircle className="h-4 w-4 text-[#64748B]" />
                        My Profile
                      </Link>
                      <Link
                        to={ROUTES.CUSTOMER_NOTIFICATIONS}
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#0F1E36] hover:bg-[#FAF7F0]"
                      >
                        <Bell className="h-4 w-4 text-[#64748B]" />
                        Notifications
                      </Link>
                    </div>
                    <div className="border-t border-[#F2EFE8] pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FDF1F1]"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="animate-fade-up">
          <Outlet />
        </div>
      </main>

      <Footer />
    </div>
  );
}
