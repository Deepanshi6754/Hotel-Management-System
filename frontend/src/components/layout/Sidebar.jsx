import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { BRAND } from '../../constants/brand';
import { isAdminRole } from '../../constants/roles';
import { ADMIN_NAV_GROUPS, STAFF_NAV_GROUPS, hasNavAccess } from '../../constants/navigation';

export default function Sidebar({ isOpen, onClose, collapsed = false, onToggleCollapse }) {
  const { user } = useSelector((state) => state.auth);
  const adminMode = isAdminRole(user?.role);
  const groups = adminMode ? ADMIN_NAV_GROUPS : STAFF_NAV_GROUPS;

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F1E36]/55 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#1E3356] bg-[#0F1E36] text-[#F8F6F1] transition-all duration-200 lg:static lg:translate-x-0 ${
          collapsed ? 'w-[264px] lg:w-[78px]' : 'w-[264px]'
        } ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C89B3C]/40 bg-[#C89B3C] font-display text-sm font-bold text-[#0F1E36] shadow-xs">
              HE
            </div>
            {(!collapsed || isOpen) && (
              <div className="min-w-0">
                <p className="truncate font-display text-base font-semibold tracking-wide text-white">
                  {BRAND.shortName}
                </p>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-[#C89B3C] uppercase">
                  {adminMode ? 'Executive Admin' : 'Operations Desk'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-[#C89B3C] lg:inline-flex"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {groups.map((group) => {
            const visibleItems = group.items.filter((item) => hasNavAccess(user, item.permission));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title}>
                {(!collapsed || isOpen) && (
                  <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-400/90 uppercase">
                    {group.title}
                  </p>
                )}
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onClose}
                        title={collapsed && !isOpen ? item.label : undefined}
                        className={({ isActive }) =>
                          `group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all lg:min-h-[38px] ${
                            collapsed && !isOpen ? 'lg:justify-center lg:px-2' : ''
                          } ${
                            isActive
                              ? 'bg-white/12 text-white shadow-[inset_3px_0_0_#C89B3C]'
                              : 'text-slate-300 hover:bg-white/6 hover:text-white'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-colors ${
                                isActive ? 'text-[#C89B3C]' : 'text-slate-400 group-hover:text-slate-200'
                              }`}
                            />
                            {(!collapsed || isOpen) && <span className="truncate">{item.label}</span>}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Panel Status */}
        {(!collapsed || isOpen) && (
          <div className="border-t border-white/10 px-4 py-3 text-[11px] text-slate-400">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-300">Hospitality Cloud</span>
              <span className="inline-flex items-center gap-1.5 text-[#E5C16C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                Live
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
