import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/routes';
import {
  Wrench,
  Bell,
  Search,
  ChevronRight,
  LogOut,
  SlidersHorizontal,
} from 'lucide-react';

import type {
  TechnicianTicket,
  TicketPriority,
  TicketStatus,
  ReplacementPart,
  TechnicianProfile,
} from '../../components/technician/types';
import { INITIAL_TICKETS, INITIAL_TECHNICIAN_PROFILE } from '../../components/technician/mockData';
import TicketCard from '../../components/technician/TicketCard';
import TicketDetailView from '../../components/technician/TicketDetailView';
import TechnicianSettingsView from '../../components/technician/TechnicianSettingsView';
import BottomNav from '../../components/technician/BottomNav';
import NotificationSheet, { type TechnicianNotification } from '../../components/technician/NotificationSheet';

const INITIAL_NOTIFICATIONS: TechnicianNotification[] = [
  {
    id: 'n1',
    type: 'urgent',
    title: 'Việc khẩn cấp mới được giao',
    description: 'SC-1049 · Rò rỉ nước dưới bồn rửa tại P.401, cần xử lý trước 12:00.',
    time: '5 phút trước',
    isRead: false,
    ticketCode: 'SC-1049',
  },
  {
    id: 'n2',
    type: 'priority_change',
    title: 'Quản lý đổi mức ưu tiên',
    description: 'SC-1047 · Điều hòa không lạnh (P.205) được nâng lên mức Cao.',
    time: '1 giờ trước',
    isRead: false,
    ticketCode: 'SC-1047',
  },
  {
    id: 'n3',
    type: 'due_soon',
    title: 'Sắp đến hạn xử lý',
    description: 'SC-1046 · Quạt trần kêu to (P.302) còn hạn đến 26/10.',
    time: 'Hôm nay, 07:30',
    isRead: true,
    ticketCode: 'SC-1046',
  },
  {
    id: 'n4',
    type: 'confirmed',
    title: 'Người thuê đã xác nhận',
    description: 'SC-1041 · Bóng đèn hành lang tầng 2 đã được xác nhận hoàn thành.',
    time: 'Hôm qua',
    isRead: true,
    ticketCode: 'SC-1041',
  },
];

export default function TechnicianPage() {
  const navigate = useNavigate();

  // Navigation tab: 'jobs' | 'settings'
  const [activeTab, setActiveTab] = useState<'jobs' | 'settings'>('jobs');

  // Ticket Data State
  const [tickets, setTickets] = useState<TechnicianTicket[]>(INITIAL_TICKETS);
  const [profile, setProfile] = useState<TechnicianProfile>(INITIAL_TECHNICIAN_PROFILE);

  // Active Detail View (null means list view)
  const [activeDetailTicket, setActiveDetailTicket] = useState<TechnicianTicket | null>(null);

  // Notifications State
  const [notifications, setNotifications] = useState<TechnicianNotification[]>(INITIAL_NOTIFICATIONS);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Filters State
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate(ROUTES.AUTH.LOGIN);
  };

  // Accept a new ticket -> changes to in_progress
  const handleAcceptTicket = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'in_progress' } : t))
    );
    showToast('Đã tiếp nhận công việc! Trạng thái chuyển sang Đang xử lý.');
  };

  // Submit resolution -> changes to completed
  const handleSubmitResolution = (
    ticketId: string,
    data: { note: string; parts: ReplacementPart[]; photoUrl?: string }
  ) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'completed',
              resolutionNote: data.note,
              parts: data.parts,
              resolutionImageUrl: data.photoUrl,
              deadline: 'Đã đóng',
              completedAt: new Date().toLocaleDateString('vi-VN'),
            }
          : t
      )
    );
    setActiveDetailTicket(null);
    showToast('Đã hoàn thành công việc và cập nhật kết quả xử lý!');
  };

  // Mark all notifications as read
  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('Đã đánh dấu tất cả thông báo là đã đọc.');
  };

  // Select a notification
  const handleSelectNotification = (n: TechnicianNotification) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
    );
    if (n.ticketCode) {
      const target = tickets.find((t) => t.code === n.ticketCode);
      if (target) {
        setActiveTab('jobs');
        setActiveDetailTicket(target);
      }
    }
  };

  // Counts for KPIs & Notifications
  const counts = useMemo(() => {
    const newCount = tickets.filter((t) => t.status === 'new').length;
    const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
    const completedCount = tickets.filter((t) => t.status === 'completed').length;
    const urgentCount = tickets.filter(
      (t) => t.priority === 'Khẩn cấp' && t.status !== 'completed'
    ).length;
    const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;
    return { newCount, inProgressCount, completedCount, urgentCount, unreadNotificationsCount };
  }, [tickets, notifications]);

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      // Status filter
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;

      // Priority filter
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesRoom = t.roomCode.toLowerCase().includes(q);
        const matchesBed = t.bedCode?.toLowerCase().includes(q);
        const matchesCode = t.code.toLowerCase().includes(q);
        const matchesCategory = t.category.toLowerCase().includes(q);
        return matchesTitle || matchesRoom || matchesBed || matchesCode || matchesCategory;
      }

      return true;
    });
  }, [tickets, statusFilter, priorityFilter, searchQuery]);

  // Clear all filters
  const handleClearFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="h-[100dvh] bg-slate-50 font-sans text-slate-800 antialiased flex flex-col overflow-hidden">
      {/* 1. TOP HEADER (Desktop Persistent Bar) */}
      <header className="hidden md:flex shrink-0 sticky top-0 z-30 h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-brand-600 text-white shadow-xs">
            <Wrench className="size-5" />
          </div>
          <div>
            <div className="font-heading text-sm font-bold text-slate-900 leading-tight">
              KTX Hub
            </div>
            <div className="text-[11px] font-medium text-slate-400 leading-none">
              Cổng Kỹ Thuật & Vận Hành
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 rounded-full bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('jobs');
                setActiveDetailTicket(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'jobs' ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Công việc
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('settings');
                setActiveDetailTicket(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'settings' ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cài đặt
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* Bell Notification Button on Desktop */}
          <button
            type="button"
            onClick={() => setIsNotificationOpen(true)}
            aria-label="Thông báo"
            className="relative grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <Bell className="size-4" />
            {counts.unreadNotificationsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs">
                {counts.unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Technician Profile Pill */}
          <div className="flex items-center gap-3">
            <div className="grid size-8 place-items-center rounded-full bg-blue-100 text-xs font-bold text-brand-700">
              {profile.avatar}
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-900 leading-tight">{profile.name}</div>
              <div className="text-[11px] text-slate-400 font-medium">Kỹ thuật viên</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất"
            className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </header>

      {/* Main Container - strictly structured for fixed header & scrollable body */}
      <main className="flex-1 flex flex-col w-full max-w-5xl mx-auto overflow-hidden min-h-0">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-4 inset-x-4 z-50 md:static md:my-2 mx-auto max-w-md rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-lg md:shadow-xs animate-in fade-in duration-200">
            {toastMessage}
          </div>
        )}

        {/* 2. TAB: CÀI ĐẶT (Settings View) */}
        {activeTab === 'settings' && (
          <div className="flex-1 overflow-y-auto p-4 md:p-6 min-h-0">
            <TechnicianSettingsView
              profile={profile}
              onUpdateProfile={(updated: TechnicianProfile) => {
                setProfile(updated);
                showToast('Đã lưu thông tin cá nhân!');
              }}
              onLogout={handleLogout}
            />
          </div>
        )}

        {/* 3. TAB: CÔNG VIỆC (Jobs View) */}
        {activeTab === 'jobs' && (
          <>
            {/* If a detail ticket is open, show the scrollable detail screen */}
            {activeDetailTicket ? (
              <div className="flex-1 overflow-y-auto p-4 md:p-6 min-h-0">
                <TicketDetailView
                  ticket={activeDetailTicket}
                  onBack={() => setActiveDetailTicket(null)}
                  onSubmitResolution={handleSubmitResolution}
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                {/* FIXED TOP CONTROLS SECTION */}
                <div className="shrink-0 bg-slate-50 space-y-3 pb-3 z-20 border-b border-slate-200/50 shadow-2xs">
                  {/* Mobile Blue Curved Header (Images 0, 1, 2) */}
                  <div className="rounded-b-3xl md:rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-5 md:p-6 text-white shadow-sm">
                    {/* Top Row on Mobile: Avatar, Name, Bell */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="grid size-11 place-items-center rounded-full bg-white/20 ring-2 ring-white/30 text-white font-bold text-sm">
                          {profile.avatar}
                        </div>
                        <div>
                          <div className="font-heading text-base font-bold leading-tight">
                            {profile.name}
                          </div>
                          <div className="text-xs text-blue-200 font-medium">
                            Kỹ thuật viên
                          </div>
                        </div>
                      </div>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsNotificationOpen(true)}
                          aria-label="Thông báo"
                          className="grid size-9 place-items-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
                        >
                          <Bell className="size-5" />
                          {counts.unreadNotificationsCount > 0 && (
                            <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs">
                              {counts.unreadNotificationsCount}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Title & Subtitle */}
                    <div className="mt-4">
                      <h1 className="font-heading text-2xl font-extrabold tracking-tight">
                        Công việc hôm nay
                      </h1>
                      <p className="mt-0.5 text-xs text-blue-100 font-medium">
                        Thứ Bảy, 24/10/2026 · {tickets.length} việc cần xử lý
                      </p>
                    </div>

                    {/* Urgent Alert Banner (Red Pill) */}
                    {counts.urgentCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setPriorityFilter('Khẩn cấp')}
                        className="mt-3.5 flex w-full items-center justify-between rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-white animate-pulse" />
                          <span>{counts.urgentCount} việc khẩn cấp đang chờ</span>
                        </div>
                        <ChevronRight className="size-4" />
                      </button>
                    )}
                  </div>

                  {/* Fixed KPI Cards + Search + Filters container */}
                  <div className="px-4 md:px-0 space-y-3">
                    {/* KPI Status Cards */}
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-4 -mt-2 md:mt-0">
                      {/* Card 1: Mới giao */}
                      <button
                        type="button"
                        onClick={() =>
                          setStatusFilter(statusFilter === 'new' ? 'all' : 'new')
                        }
                        className={`flex flex-col items-center justify-center rounded-2xl border bg-white p-3 transition-all shadow-xs ${
                          statusFilter === 'new'
                            ? 'border-brand-600 ring-2 ring-brand-600/20 bg-blue-50/20'
                            : 'border-slate-200/90 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-heading text-xl sm:text-2xl font-extrabold text-brand-600">
                          {counts.newCount}
                        </span>
                        <span className="mt-0.5 text-[11px] font-bold text-slate-700">
                          Mới giao
                        </span>
                      </button>

                      {/* Card 2: Đang xử lý */}
                      <button
                        type="button"
                        onClick={() =>
                          setStatusFilter(
                            statusFilter === 'in_progress' ? 'all' : 'in_progress'
                          )
                        }
                        className={`flex flex-col items-center justify-center rounded-2xl border bg-white p-3 transition-all shadow-xs ${
                          statusFilter === 'in_progress'
                            ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/20'
                            : 'border-slate-200/90 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-heading text-xl sm:text-2xl font-extrabold text-amber-600">
                          {counts.inProgressCount}
                        </span>
                        <span className="mt-0.5 text-[11px] font-bold text-amber-700">
                          Đang xử lý
                        </span>
                      </button>

                      {/* Card 3: Hoàn thành */}
                      <button
                        type="button"
                        onClick={() =>
                          setStatusFilter(
                            statusFilter === 'completed' ? 'all' : 'completed'
                          )
                        }
                        className={`flex flex-col items-center justify-center rounded-2xl border bg-white p-3 transition-all shadow-xs ${
                          statusFilter === 'completed'
                            ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/20'
                            : 'border-slate-200/90 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-heading text-xl sm:text-2xl font-extrabold text-emerald-600">
                          {counts.completedCount}
                        </span>
                        <span className="mt-0.5 text-[11px] font-bold text-emerald-700">
                          Hoàn thành
                        </span>
                      </button>
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                      <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Tìm công việc, phòng, giường..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200/90 bg-white py-2.5 pl-10 pr-4 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 shadow-2xs font-medium"
                      />
                    </div>

                    {/* Priority Filter Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                      <button
                        type="button"
                        onClick={() => setPriorityFilter('all')}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                          priorityFilter === 'all'
                            ? 'bg-slate-900 text-white shadow-2xs'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Tất cả
                      </button>

                      <button
                        type="button"
                        onClick={() => setPriorityFilter('Khẩn cấp')}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                          priorityFilter === 'Khẩn cấp'
                            ? 'bg-red-600 text-white shadow-2xs'
                            : 'border border-slate-200 bg-white text-red-600 hover:bg-red-50'
                        }`}
                      >
                        Khẩn cấp
                      </button>

                      <button
                        type="button"
                        onClick={() => setPriorityFilter('Cao')}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                          priorityFilter === 'Cao'
                            ? 'bg-amber-500 text-white shadow-2xs'
                            : 'border border-slate-200 bg-white text-amber-700 hover:bg-amber-50'
                        }`}
                      >
                        Cao
                      </button>

                      <button
                        type="button"
                        onClick={() => setPriorityFilter('Bình thường')}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                          priorityFilter === 'Bình thường'
                            ? 'bg-brand-600 text-white shadow-2xs'
                            : 'border border-slate-200 bg-white text-brand-700 hover:bg-blue-50'
                        }`}
                      >
                        Bình thường
                      </button>
                    </div>

                    {/* Tasks count & Clear Filter Row */}
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500 px-1 pt-0.5">
                      <span>{filteredTickets.length} công việc</span>
                      {(statusFilter !== 'all' ||
                        priorityFilter !== 'all' ||
                        searchQuery.trim()) && (
                        <button
                          type="button"
                          onClick={handleClearFilters}
                          className="font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                        >
                          Xóa lọc
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* SCROLLABLE TICKET LIST ONLY */}
                <div className="flex-1 overflow-y-auto px-4 md:px-0 pt-3 pb-24 md:pb-8 space-y-3.5 min-h-0">
                  {filteredTickets.length > 0 ? (
                    filteredTickets.map((ticket) => (
                      <TicketCard
                        key={ticket.id}
                        ticket={ticket}
                        onAccept={handleAcceptTicket}
                        onComplete={(t: TechnicianTicket) => setActiveDetailTicket(t)}
                        onSelect={(t: TechnicianTicket) => setActiveDetailTicket(t)}
                      />
                    ))
                  ) : (
                    /* Empty Filter State */
                    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/70 p-10 text-center">
                      <SlidersHorizontal className="size-8 text-slate-300 mb-2" />
                      <div className="text-xs font-medium text-slate-500">
                        Không có công việc phù hợp bộ lọc.
                      </div>
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="mt-3 text-xs font-semibold text-brand-600 hover:underline"
                      >
                        Bỏ lọc để xem tất cả
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* 4. BOTTOM NAVIGATION (Mobile Fixed Bar) */}
      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

      {/* 5. NOTIFICATION BOTTOM SHEET / MODAL */}
      <NotificationSheet
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        onSelectNotification={handleSelectNotification}
      />
    </div>
  );
}
