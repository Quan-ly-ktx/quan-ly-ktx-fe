import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../components/common/Icons";
import { Toast } from "../../components/common/Toast";
import { Button } from "../../components/common/UIElements";
import { ROUTES } from "../../utils/routes";
import { mockStore } from "../../services/mockData";
import type { TicketStatus } from "../../types/dorm";
import {
  TicketCard,
  TicketDetailView,
  ChangePasswordModal,
  NoticeSheet,
} from "../../components/technician";

const filters: ("Tất cả" | TicketStatus)[] = ["Tất cả", "Mới giao", "Đang xử lý", "Hoàn thành"];

export default function TechnicianPage() {
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"Tất cả" | TicketStatus>("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");
  const [tab, setTab] = useState<"jobs" | "settings">("jobs");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    return mockStore.subscribe(() => {
      setSnapshot(mockStore.getSnapshot());
    });
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);

  const currentTech = "Võ Văn Thịnh";
  const myTickets = snapshot.tickets.filter(
    (t) => !t.assignee || t.assignee === currentTech || t.assigneeStaffId === "tech-1"
  );

  const filteredTickets = myTickets.filter((t) => {
    const matchesFilter = filter === "Tất cả" ? true : t.status === filter;
    const matchesSearch = searchQuery.trim()
      ? t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.room.includes(searchQuery) ||
        t.reporter.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesFilter && matchesSearch;
  });

  const selectedTicket = snapshot.tickets.find((t) => t.id === selectedId);
  const unreadNotices = snapshot.notices.filter((n) => !n.read).length;
  const inProgressCount = myTickets.filter((t) => t.status === "Đang xử lý").length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-start items-center py-0 lg:py-6 font-sans">
      <div className="w-full max-w-md lg:max-w-7xl bg-white lg:rounded-sm lg:border lg:border-slate-200 lg:shadow-xs flex flex-col min-h-screen lg:min-h-[88vh]">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
          {/* Brand Info */}
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-xs bg-brand-500 text-white font-bold text-xs shadow-xs">
              KT
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xs lg:text-sm font-bold text-slate-900 leading-tight">
                  KTX Hub · Kỹ thuật
                </h1>
                <span className="hidden lg:inline-flex items-center rounded-xs bg-emerald-50 px-1.5 py-0.5 text-2xs font-semibold text-emerald-700 border border-emerald-200">
                  Đang trực ca
                </span>
              </div>
              <p className="text-2xs text-slate-400">{currentTech}</p>
            </div>
          </div>

          {/* Desktop Navigation Switcher */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-sm">
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setTab("jobs");
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xs text-xs font-semibold transition-colors cursor-pointer ${
                tab === "jobs"
                  ? "bg-white text-brand-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon name="tools" className="size-3.5" />
              <span>Công việc</span>
              {inProgressCount > 0 && (
                <span className="rounded-full bg-brand-100 text-brand-700 px-1.5 py-0.2 text-2xs font-bold">
                  {inProgressCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setTab("settings");
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xs text-xs font-semibold transition-colors cursor-pointer ${
                tab === "settings"
                  ? "bg-white text-brand-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon name="settings" className="size-3.5" />
              <span>Cài đặt</span>
            </button>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Thông báo"
              className="relative grid size-9 place-items-center rounded-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
              onClick={() => setNoticeOpen(true)}
            >
              <Icon name="bell" className="size-4" />
              {unreadNotices > 0 && (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-600" />
              )}
            </button>
            <button
              type="button"
              aria-label="Đăng xuất"
              className="grid size-9 place-items-center rounded-xs text-slate-400 hover:text-red-600 hover:bg-slate-100 cursor-pointer"
              onClick={() => navigate(ROUTES.AUTH.LOGIN)}
            >
              <Icon name="logout" className="size-4" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          {tab === "jobs" ? (
            <div className="p-3 lg:p-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
              {/* ================= MASTER COLUMN (Ticket List) ================= */}
              <div
                className={`space-y-3 lg:col-span-5 xl:col-span-4 lg:flex lg:flex-col lg:border-r lg:border-slate-100 lg:pr-6 ${
                  selectedTicket ? "hidden lg:flex" : "block"
                }`}
              >
                {/* Desktop Search Bar */}
                <div className="hidden lg:block">
                  <input
                    type="text"
                    placeholder="Tìm theo sự cố, phòng, người báo..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 w-full rounded-sm border border-slate-200 px-3 text-xs outline-none focus:border-brand-500 bg-slate-50 placeholder:text-slate-400"
                  />
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-100 no-scrollbar">
                  {filters.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFilter(f)}
                      className={`whitespace-nowrap px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer transition-colors ${
                        filter === f
                          ? "bg-brand-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {/* Scrollable Ticket List */}
                <div className="mt-1 grid gap-2.5 lg:max-h-[calc(88vh-200px)] lg:overflow-y-auto lg:pr-1">
                  {filteredTickets.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 rounded-sm border border-dashed border-slate-200 bg-slate-50/50">
                      Không có phiếu sự cố nào trong mục này.
                    </div>
                  ) : (
                    filteredTickets.map((t) => (
                      <TicketCard
                        key={t.id}
                        ticket={t}
                        isSelected={selectedId === t.id}
                        onClick={() => setSelectedId(t.id)}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* ================= DETAIL COLUMN (Inspection & Resolution) ================= */}
              <div
                className={`lg:col-span-7 xl:col-span-8 ${
                  selectedTicket ? "block" : "hidden lg:flex lg:flex-col"
                }`}
              >
                {selectedTicket ? (
                  <div className="lg:rounded-sm lg:border lg:border-slate-200 lg:bg-white lg:p-2 lg:shadow-2xs">
                    <TicketDetailView
                      ticket={selectedTicket}
                      onBack={() => setSelectedId(null)}
                      showToast={showToast}
                    />
                  </div>
                ) : (
                  <div className="hidden lg:flex flex-1 flex-col items-center justify-center p-16 text-center rounded-sm border border-dashed border-slate-200 bg-slate-50/40 min-h-[420px]">
                    <div className="size-12 rounded-full bg-brand-50 text-brand-600 grid place-items-center mb-3 shadow-2xs">
                      <Icon name="tools" className="size-6" />
                    </div>
                    <h3 className="font-bold text-sm text-slate-800">Chưa chọn phiếu sự cố</h3>
                    <p className="text-xs text-slate-500 max-w-sm mt-1.5 leading-relaxed">
                      Chọn một phiếu từ danh sách bên trái để kiểm tra chi tiết sự cố, vị trí phòng/giường, kê khai vật tư thay thế và xác nhận hoàn tất.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ================= SETTINGS TAB ================= */
            <div className="p-4 lg:p-8 max-w-2xl mx-auto grid gap-4 text-xs">
              <div className="rounded-sm border border-slate-200 p-5 bg-white shadow-xs space-y-3">
                <h3 className="font-heading text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Hồ sơ nhân viên kỹ thuật
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600 pt-1">
                  <div>
                    <span className="text-2xs text-slate-400 block font-semibold uppercase">Họ và tên</span>
                    <span className="font-bold text-slate-900 text-xs">{currentTech}</span>
                  </div>
                  <div>
                    <span className="text-2xs text-slate-400 block font-semibold uppercase">Tài khoản</span>
                    <span className="font-mono text-slate-800 text-xs">technician@gmail.com</span>
                  </div>
                  <div>
                    <span className="text-2xs text-slate-400 block font-semibold uppercase">Chuyên môn</span>
                    <span className="text-xs text-slate-700">Điện nước, Điều hòa, Thiết bị KTX</span>
                  </div>
                  <div>
                    <span className="text-2xs text-slate-400 block font-semibold uppercase">Trạng thái</span>
                    <span className="inline-flex items-center text-emerald-700 font-semibold text-xs gap-1">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      Đang trực ca
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-sm border border-slate-200 p-5 bg-white shadow-xs grid sm:grid-cols-2 gap-3">
                <Button
                  label="Đổi mật khẩu"
                  className="h-10 w-full rounded-sm border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  onClick={() => setPwModal(true)}
                >
                  Đổi mật khẩu tài khoản
                </Button>
                <Button
                  label="Đăng xuất"
                  className="h-10 w-full rounded-sm border border-red-200 bg-red-50 font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
                  onClick={() => navigate(ROUTES.AUTH.LOGIN)}
                >
                  Đăng xuất
                </Button>
              </div>
            </div>
          )}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden sticky bottom-0 z-20 flex h-12 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setTab("jobs");
            }}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-2xs font-semibold cursor-pointer ${
              tab === "jobs" && !selectedId ? "text-brand-600" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Icon name="tools" className="size-4" />
            <span>Công việc</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setTab("settings");
            }}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-2xs font-semibold cursor-pointer ${
              tab === "settings" ? "text-brand-600" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Icon name="settings" className="size-4" />
            <span>Cài đặt</span>
          </button>
        </nav>

        {/* Notification Sheet */}
        {noticeOpen && (
          <NoticeSheet
            notices={snapshot.notices}
            unreadCount={unreadNotices}
            onClose={() => setNoticeOpen(false)}
          />
        )}

        {/* Change Password Modal */}
        {pwModal && (
          <ChangePasswordModal
            onClose={() => setPwModal(false)}
            showToast={showToast}
          />
        )}

        {toastMessage && (
          <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
        )}
      </div>
    </div>
  );
}
