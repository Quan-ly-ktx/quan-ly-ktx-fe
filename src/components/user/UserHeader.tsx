import { useState, useRef, useEffect } from 'react';
import { Building2, Bell, KeyRound, LogOut, Menu } from 'lucide-react';

interface UserHeaderProps {
  currentTabName: string;
  onOpenChangePassword: () => void;
  onLogout: () => void;
  onToggleSidebar?: () => void;
}

export default function UserHeader({
  currentTabName,
  onOpenChangePassword,
  onLogout,
  onToggleSidebar,
}: UserHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white px-3 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu Button + Brand & Breadcrumb */}
      <div className="flex items-center gap-3 sm:gap-6 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Mở menu điều hướng"
            className="grid size-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden transition-colors shrink-0"
          >
            <Menu className="size-5" />
          </button>
        )}

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="grid size-9 place-items-center rounded-xl bg-brand-600 text-white shadow-xs">
            <Building2 className="size-5" />
          </div>
          <div>
            <div className="font-heading text-sm font-bold leading-tight text-slate-900">
              KTX Hub
            </div>
            <div className="text-[11px] font-medium leading-none text-slate-400">
              Cổng người thuê
            </div>
          </div>
        </div>

        <div className="hidden h-5 w-px bg-slate-200 md:block shrink-0" />

        <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 md:flex min-w-0 truncate">
          <span className="shrink-0">Người thuê</span>
          <span className="text-slate-300 shrink-0">›</span>
          <span className="text-slate-900 font-semibold truncate">{currentTabName}</span>
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          aria-label="Thông báo"
          className="relative grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <Bell className="size-4" />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-600" />
        </button>

        {/* User profile with dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 sm:gap-3 rounded-xl p-1.5 hover:bg-slate-50 transition-colors"
          >
            <div className="grid size-8 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 ring-2 ring-white shrink-0">
              HN
            </div>
            <div className="hidden text-left sm:block">
              <div className="text-xs font-bold leading-tight text-slate-900 truncate max-w-[130px]">
                Nguyễn Hoàng Nam
              </div>
              <div className="text-[11px] leading-none text-slate-400 font-medium">
                Người thuê
              </div>
            </div>
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-slate-100 bg-white py-1.5 shadow-xl ring-1 ring-black/5 z-50">
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenChangePassword();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <KeyRound className="size-3.5 text-slate-400" />
                Đổi mật khẩu
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="size-3.5 text-red-500" />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
