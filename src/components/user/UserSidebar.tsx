import { BedDouble, FileText, Car, AlertTriangle, LogOut, X } from 'lucide-react';

export type UserTabType = 'room' | 'invoices' | 'vehicles' | 'maintenance';

interface UserSidebarProps {
  activeTab: UserTabType;
  onSelectTab: (tab: UserTabType) => void;
  onLogout: () => void;
  invoiceCount?: number;
  maintenanceCount?: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function UserSidebar({
  activeTab,
  onSelectTab,
  onLogout,
  invoiceCount = 1,
  maintenanceCount = 1,
  mobileOpen = false,
  onCloseMobile,
}: UserSidebarProps) {
  const navItems = [
    {
      id: 'room' as UserTabType,
      label: 'Phòng của tôi',
      icon: BedDouble,
    },
    {
      id: 'invoices' as UserTabType,
      label: 'Hóa đơn',
      icon: FileText,
      badge: invoiceCount > 0 ? invoiceCount : undefined,
    },
    {
      id: 'vehicles' as UserTabType,
      label: 'Phương tiện',
      icon: Car,
    },
    {
      id: 'maintenance' as UserTabType,
      label: 'Báo hỏng vật tư',
      icon: AlertTriangle,
      badge: maintenanceCount > 0 ? maintenanceCount : undefined,
    },
  ];

  const handleTabClick = (tab: UserTabType) => {
    onSelectTab(tab);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        {/* Mobile Header with close button */}
        <div className="flex items-center justify-between lg:hidden border-b border-slate-100 pb-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Menu Người Thuê
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Đóng menu"
              className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div>
          <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            CỦA TÔI
          </div>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabClick(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-50/80 text-brand-600 shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`size-4 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="grid size-5 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* User profile footer card */}
      <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
            HN
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-slate-900">
              Nguyễn Hoàng Nam
            </div>
            <div className="truncate text-[11px] text-slate-500 font-medium">
              student@gmail.com
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Đăng xuất"
          title="Đăng xuất"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white p-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        {navContent}
      </aside>

      {/* Mobile Drawer (Visible when mobileOpen is true on < lg) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          {/* Drawer container */}
          <div className="relative z-10 w-72 max-w-[85vw] bg-white p-4 shadow-2xl flex flex-col justify-between h-full animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
