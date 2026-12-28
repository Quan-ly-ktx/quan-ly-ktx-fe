import { useState } from "react";
import { Button, Icon } from "../common/index.ts";
import { GlobalSearch } from "./GlobalSearch.tsx";
import type { Invoice } from "../../types/index.ts";

export function AdminHeader({
  onOpenSidebar,
  onNavigate,
  onLogout,
  onOpenPassword,
  invoices,
  userName,
}: {
  onOpenSidebar: () => void;
  onNavigate: (label: string) => void;
  onLogout: () => void;
  onOpenPassword: () => void;
  invoices?: Invoice[];
  userName?: string;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const displayName = userName?.trim() || "Quản lý";
  const initials = displayName
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-sticky flex h-18 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-6 lg:px-8">
      <Button
        label="Mở menu"
        className="grid size-9 shrink-0 place-items-center rounded-sm text-slate-600 hover:bg-slate-100 lg:hidden"
        onClick={onOpenSidebar}
      >
        <Icon name="menu" />
      </Button>

      <GlobalSearch onNavigate={onNavigate} invoices={invoices} />

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <div className="relative">
          <Button
            className="flex h-9 items-center gap-2 rounded-sm px-2 hover:bg-slate-100"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <span className="grid size-7 place-items-center rounded-sm bg-brand-50 text-xs font-semibold text-brand-700 border border-brand-100">
              {initials}
            </span>
            <span className="hidden text-left xl:block">
              <span className="block max-w-40 truncate text-sm font-semibold text-slate-800">
                {displayName}
              </span>
              <span className="block text-xs text-slate-500">Quản lý</span>
            </span>
            <Icon
              name="chevron"
              className="hidden size-4 rotate-90 text-slate-400 xl:block"
            />
          </Button>
          {profileOpen && (
            <div className="absolute right-0 top-11 z-dropdown w-52 overflow-hidden rounded-sm border border-slate-200 bg-white p-1 shadow-md">
              <Button
                className="flex h-9 w-full items-center gap-2 rounded-sm px-3 text-left text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate("Kĩ thuật viên");
                }}
              >
                <Icon name="settings" className="size-4" /> Kĩ thuật viên
              </Button>
              <Button
                className="flex h-9 w-full items-center gap-2 rounded-sm px-3 text-left text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setProfileOpen(false);
                  onOpenPassword();
                }}
              >
                <Icon name="settings" className="size-4" /> Đổi mật khẩu
              </Button>
              <Button
                className="flex h-9 w-full items-center gap-2 rounded-sm px-3 text-left text-sm text-danger-600 hover:bg-danger-50"
                onClick={onLogout}
              >
                <Icon name="logout" className="size-4" /> Đăng xuất
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
