import { useState, useEffect } from "react";
import { Icon } from "../common/Icons";
import { Drawer } from "../common/Drawer";
import { AccountMenu } from "../common/AccountMenu";
import type { Invoice, Notice } from "../../types/dorm";

export function AdminHeader({
  onOpenSidebar,
  onNavigate,
  onLogout,
  showToast,
  invoices,
  notices,
  onOpenOnboarding,
}: {
  onOpenSidebar: () => void;
  onNavigate: (label: string) => void;
  onLogout: () => void;
  showToast: (msg: string) => void;
  invoices: Invoice[];
  notices: Notice[];
  onOpenOnboarding: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [noticeDrawer, setNoticeDrawer] = useState(false);

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unreadCount = notices.filter((n) => !n.read).length;

  const searchResults = searchQuery.trim()
    ? invoices.filter(
        (i) =>
          i.tenant.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.room.includes(searchQuery)
      )
    : [];

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Mở menu"
            className="grid size-8 place-items-center rounded-sm text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={onOpenSidebar}
          >
            <Icon name="grid" className="size-4" />
          </button>

          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 rounded-sm border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-400 hover:border-slate-300 hover:bg-white transition-all w-48 sm:w-64"
          >
            <Icon name="search" className="size-3.5 text-slate-400" />
            <span className="truncate">Tìm người thuê, phòng, HĐ...</span>
            <kbd className="ml-auto hidden rounded-xs border border-slate-200 bg-white px-1 font-mono text-[10px] sm:inline">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Onboard button */}
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-sm bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 transition-colors shadow-xs"
          >
            <Icon name="plus" className="size-3.5" />
            <span>Tiếp nhận khách</span>
          </button>

          {/* Notification bell */}
          <button
            type="button"
            aria-label="Thông báo"
            onClick={() => setNoticeDrawer(true)}
            className="relative grid size-8 place-items-center rounded-sm text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <Icon name="bell" className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-600 ring-2 ring-white" />
            )}
          </button>

          <div className="mx-1 h-5 w-px bg-slate-200" />

          {/* Account Menu */}
          <AccountMenu
            name="Lê Thị Quản Lý"
            subtitle="Ban Quản Lý KTX"
            initials="QL"
            onLogout={onLogout}
            showToast={showToast}
          />
        </div>
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 grid place-items-start justify-center p-4 pt-16 sm:pt-24">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-sm border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
              <Icon name="search" className="size-4 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Gõ tên người thuê, mã hóa đơn, số phòng..."
                className="w-full text-xs text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <Icon name="close" className="size-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto p-2 text-xs">
              {searchQuery.trim() === "" ? (
                <div className="p-4 text-center text-slate-400 text-2xs">
                  Gõ từ khóa để tra cứu tức thì thông tin trong hệ thống...
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-2xs">
                  Không tìm thấy kết quả phù hợp với &quot;{searchQuery}&quot;.
                </div>
              ) : (
                <div className="grid gap-1">
                  {searchResults.map((inv) => (
                    <div
                      key={inv.id}
                      onClick={() => {
                        onNavigate("Hóa đơn");
                        setSearchOpen(false);
                      }}
                      className="cursor-pointer rounded-xs p-2 hover:bg-brand-50 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{inv.tenant}</p>
                        <p className="text-2xs text-slate-400">
                          {inv.id} · Phòng {inv.room} ({inv.bed})
                        </p>
                      </div>
                      <span className="font-mono text-2xs font-bold text-brand-700">
                        {inv.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {noticeDrawer && (
        <Drawer
          title="Thông báo hệ thống"
          subtitle="Cập nhật vận hành & nhắc nhở"
          onClose={() => setNoticeDrawer(false)}
        >
          <div className="grid gap-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className={`rounded-sm border p-3 text-xs ${
                  n.read ? "border-slate-100 bg-white" : "border-brand-200 bg-brand-50/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">{n.title}</h4>
                  <span className="text-2xs text-slate-400">{n.time}</span>
                </div>
                <p className="mt-1 text-slate-600 text-2xs leading-relaxed">{n.body}</p>
              </div>
            ))}
          </div>
        </Drawer>
      )}
    </>
  );
}
