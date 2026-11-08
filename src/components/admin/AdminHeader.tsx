import { useState, useRef, useEffect } from 'react';
import { Building2, Bell, KeyRound, LogOut, Menu, ShieldCheck, ChevronDown } from 'lucide-react';
import type { AdminProfile } from './types';

interface AdminHeaderProps {
  profile: AdminProfile;
  currentTabName: string;
  unreadNotifications: number;
  onToggleSidebar: () => void;
  onOpenChangePassword: () => void;
  onLogout: () => void;
}

export default function AdminHeader({
  profile,
  currentTabName,
  unreadNotifications,
  onToggleSidebar,
  onOpenChangePassword,
  onLogout,
}: AdminHeaderProps) {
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
      {/* Left: Mobile menu + Brand + Breadcrumb */}
      <div className="flex items-center gap-3 sm:gap-6 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Mở menu điều hướng"
          className="grid size-9 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden transition-colors"
        >
          <Menu className="size-5" />
        </button>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-xl bg-brand-600 text-white shadow-xs">
            <Building2 className="size-5" />
          </div>
          <div>
            <div className="font-heading text-sm font-bold leading-tight text-slate-900">
              KTX Hub
            </div>
            <div className="text-[11px] font-medium leading-none text-slate-400">
              Bảng Quản Trị
            </div>
          </div>
        </div>

        <div className="hidden h-5 w-px shrink-0 bg-slate-200 md:block" />

        <div className="hidden min-w-0 items-center gap-2 text-xs font-medium text-slate-500 md:flex">
          <span className="shrink-0">Quản trị</span>
          <span className="shrink-0 text-slate-300">›</span>
          <span className="truncate font-semibold text-slate-900">{currentTabName}</span>
        </div>
      </div>

      {/* Right: Notifications + Profile dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Thông báo"
          className="relative grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <Bell className="size-4" />
          {unreadNotifications > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs">
              {unreadNotifications}
            </span>
          )}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-slate-50 transition-colors sm:gap-3"
          >
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 ring-2 ring-white">
              {profile.avatar}
            </div>
            <div className="hidden text-left sm:block">
              <div className="max-w-[130px] truncate text-xs font-bold leading-tight text-slate-900">
                {profile.name}
              </div>
              <div className="flex items-center gap-1 text-[11px] font-medium leading-none text-slate-400">
                <ShieldCheck className="size-3 text-brand-600" />
                {profile.role}
              </div>
            </div>
            <ChevronDown className={`hidden size-3.5 text-slate-400 transition-transform sm:block ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 z-50 mt-1.5 w-56 rounded-xl border border-slate-100 bg-white py-1.5 shadow-xl ring-1 ring-black/5">
              <div className="px-3.5 py-2">
                <div className="text-xs font-bold text-slate-900">{profile.name}</div>
                <div className="truncate text-[11px] font-medium text-slate-400">{profile.email}</div>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                  <ShieldCheck className="size-3" />
                  {profile.role}
                </span>
              </div>
              <div className="my-1 border-t border-slate-100" />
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
