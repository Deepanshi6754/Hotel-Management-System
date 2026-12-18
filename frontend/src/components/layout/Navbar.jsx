import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Search, Settings, UserCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { logout } from '../../redux/authSlice';
import { getPanelRoute, ROUTES } from '../../constants/routes';
import { isAdminRole, ROLE_LABELS } from '../../constants/roles';
import { ADMIN_NAV_GROUPS, STAFF_NAV_GROUPS, hasNavAccess } from '../../constants/navigation';
import HotelSwitcher from './HotelSwitcher';
import NotificationBell from '../notifications/NotificationBell';

export default function Navbar({ onMenuClick, onToggleSidebar }) {
  const handleMenuToggle = onMenuClick || onToggleSidebar;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const quickLinks = useMemo(() => {
    const groups = isAdminRole(user?.role) ? ADMIN_NAV_GROUPS : STAFF_NAV_GROUPS;
    const all = groups.flatMap((g) =>
      g.items
        .filter((item) => hasNavAccess(user, item.permission))
        .map((item) => ({ ...item, group: g.title }))
    );
    const q = searchQuery.trim().toLowerCase();
    if (!q) return all.slice(0, 6);
    return all.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  }, [user, searchQuery]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await dispatch(logout());
    toast.success('Signed out');
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const handleJump = (to) => {
    setSearchQuery('');
    setSearchFocused(false);
    navigate(to);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-[#E6E1D6] bg-white/95 px-3 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={handleMenuToggle}
          className="shrink-0 rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] p-2 text-[#0F1E36] transition-colors hover:border-[#C89B3C] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <div className="min-w-0">
          <HotelSwitcher />
        </div>

        {/* Global Quick Jump Search */}
        <div ref={searchRef} className="relative hidden max-w-xs flex-1 md:block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && quickLinks.length > 0) {
                e.preventDefault();
                handleJump(quickLinks[0].to);
              }
              if (e.key === 'Escape') {
                setSearchFocused(false);
              }
            }}
            placeholder="Quick jump to module..."
            aria-label="Quick jump to module"
            className="w-full rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] py-1.5 pr-3 pl-8.5 text-xs text-[#0F1E36] transition-colors outline-none placeholder:text-[#94A3B8] focus:border-[#0F1E36] focus:bg-white focus:ring-2 focus:ring-[#C89B3C]/20"
          />

          {searchFocused && quickLinks.length > 0 && (
            <div className="absolute top-full left-0 z-40 mt-1.5 w-full overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white p-1.5 shadow-[0_16px_40px_rgba(15,30,54,0.12)]">
              <p className="px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#64748B] uppercase">
                {searchQuery ? 'Matching Modules' : 'Quick Access'}
              </p>
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => handleJump(item.to)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#0F1E36] transition-colors hover:bg-[#FAF7F0]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#C89B3C]" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-[#94A3B8]">{item.group}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <NotificationBell />

        {user && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open account menu"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] px-2 py-1 text-left transition-colors hover:border-[#C89B3C] sm:px-2.5 sm:py-1.5"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F1E36] text-xs font-bold text-[#C89B3C]">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[130px] truncate text-xs font-semibold text-[#0F1E36]">{user.name}</p>
                <p className="max-w-[130px] truncate text-[10px] font-medium text-[#64748B]">
                  {ROLE_LABELS[user.role] || user.role}
                </p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:block" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-[#E6E1D6] bg-white p-1.5 shadow-[0_16px_40px_rgba(15,30,54,0.14)]"
              >
                <div className="border-b border-[#F2EFE8] px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-[#0F1E36]">{user.name}</p>
                  <p className="truncate text-[11px] text-[#64748B]">{user.email}</p>
                  <span className="mt-1 inline-block rounded-md bg-[#FAF3E1] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#8F681B] uppercase">
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </div>
                <div className="py-1">
                  <Link
                    to={getPanelRoute(user?.role, '/profile')}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#0F1E36] transition-colors hover:bg-[#FAF7F0]"
                  >
                    <UserCircle className="h-4 w-4 text-[#64748B]" />
                    My Profile
                  </Link>
                  {isAdminRole(user?.role) &&
                    (user.role === 'super_admin' || (user.permissions || []).includes('hotel.update')) && (
                      <Link
                        to={ROUTES.ADMIN_SETTINGS}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#0F1E36] transition-colors hover:bg-[#FAF7F0]"
                      >
                        <Settings className="h-4 w-4 text-[#64748B]" />
                        Hotel Settings
                      </Link>
                    )}
                </div>
                <div className="border-t border-[#F2EFE8] pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FDF1F1]"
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
    </header>
  );
}
