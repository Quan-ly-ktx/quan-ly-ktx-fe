import { X } from 'lucide-react';
import type { AdminTab } from './types';
import { ADMIN_NAV_ITEMS } from './navItems';

export type { AdminTab };

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  badges?: Partial<Record<AdminTab, number>>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  badges = {},
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col">
      <div className="space-y-6">
        {/* Mobile drawer header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 lg:hidden">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Menu Quản Trị
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <div>
          <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            QUẢN LÝ KTX
          </div>
          <nav className="mt-3 space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const badge = badges[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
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
                  {badge !== undefined && badge > 0 && (
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-brand-600 text-white' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200/80 bg-white p-4 lg:flex">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] bg-white p-4 shadow-2xl animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
