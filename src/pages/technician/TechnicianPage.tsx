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
    if (filter === "Tất cả") return true;
    return t.status === filter;
  });

  const selectedTicket = snapshot.tickets.find((t) => t.id === selectedId);
  const unreadNotices = snapshot.notices.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-0 sm:py-6 font-sans">
      <div className="w-full max-w-md bg-white sm:rounded-sm sm:border sm:border-slate-200 sm:shadow-lg flex flex-col min-h-screen sm:min-h-[85vh]">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xs bg-brand-500 text-white font-bold text-xs shadow-xs">
              KT
            </span>
            <div>
              <h1 className="text-xs font-bold text-slate-900 leading-tight">KTX Hub · Kỹ thuật</h1>
              <p className="text-2xs text-slate-400">{currentTech}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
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

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {selectedTicket ? (
            <TicketDetailView
              ticket={selectedTicket}
              onBack={() => setSelectedId(null)}
              showToast={showToast}
            />
          ) : tab === "jobs" ? (
            <div className="p-3">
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

              {/* Ticket Cards */}
              <div className="mt-3 grid gap-2.5">
                {filteredTickets.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Không có phiếu sự cố nào trong mục này.
                  </div>
                ) : (
                  filteredTickets.map((t) => (
                    <TicketCard
                      key={t.id}
                      ticket={t}
                      onClick={() => setSelectedId(t.id)}
                    />
                  ))
                )}
              </div>
            </div>
          ) : (
            /* Settings Tab */
            <div className="p-4 grid gap-4 text-xs">
              <div className="rounded-sm border border-slate-200 p-4 bg-white">
                <h3 className="font-bold text-slate-900 mb-2">Hồ sơ nhân viên kỹ thuật</h3>
                <div className="grid gap-1.5 text-slate-600">
                  <p><span className="text-slate-400">Họ và tên:</span> {currentTech}</p>
                  <p><span className="text-slate-400">Chuyên môn:</span> Điện nước, Điều hòa, Thiết bị gia dụng KTX</p>
                  <p><span className="text-slate-400">Tài khoản:</span> technician@gmail.com</p>
                  <p><span className="text-slate-400">Trạng thái:</span> Đang trực ca</p>
                </div>
              </div>

              <div className="rounded-sm border border-slate-200 p-4 bg-white grid gap-2">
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

        {/* Bottom Navigation */}
        <nav className="sticky bottom-0 z-20 flex h-12 border-t border-slate-200 bg-white">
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
