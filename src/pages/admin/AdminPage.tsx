import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/routes';
import { KeyRound } from 'lucide-react';

import type {
  AdminTab,
  Contract,
  Invoice,
  MaintenanceStatus,
  MaintenanceTicket,
  Room,
  Student,
} from '../../components/admin/types';
import {
  ADMIN_PROFILE,
  CONTRACTS,
  INVOICES,
  MAINTENANCE_TICKETS,
  ROOMS,
  STUDENTS,
} from '../../components/admin/mockData';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminSidebar from '../../components/admin/AdminSidebar';
import DashboardTab from '../../components/admin/tabs/DashboardTab';
import RoomsTab from '../../components/admin/tabs/RoomsTab';
import StudentsTab from '../../components/admin/tabs/StudentsTab';
import ContractsTab from '../../components/admin/tabs/ContractsTab';
import InvoicesTab from '../../components/admin/tabs/InvoicesTab';
import MaintenanceTab from '../../components/admin/tabs/MaintenanceTab';
import RoomModal, { type RoomFormData } from '../../components/admin/modals/RoomModal';
import InvoiceDetailModal from '../../components/admin/modals/InvoiceDetailModal';
import CreateInvoiceModal from '../../components/admin/modals/CreateInvoiceModal';
import StudentProfileModal from '../../components/admin/modals/StudentProfileModal';
import CheckoutModal from '../../components/admin/modals/CheckoutModal';
import DispatchModal from '../../components/admin/modals/DispatchModal';
import Modal from '../../components/common/Modal';

const TAB_TITLES: Record<AdminTab, string> = {
  dashboard: 'Bảng điều khiển tổng quan',
  rooms: 'Quản lý Phòng & Giường',
  students: 'Hồ sơ Sinh viên',
  contracts: 'Hợp đồng',
  invoices: 'Hóa đơn & Đối soát VietQR',
  maintenance: 'Sự cố & Bảo trì',
};

let roomSeq = 100;
let invoiceSeq = 100;

export default function AdminPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);

  // Data state
  const [rooms, setRooms] = useState<Room[]>(ROOMS);
  const [students, setStudents] = useState<Student[]>(STUDENTS);
  const [contracts, setContracts] = useState<Contract[]>(CONTRACTS);
  const [invoices, setInvoices] = useState<Invoice[]>(INVOICES);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(MAINTENANCE_TICKETS);

  // Modal state
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);
  const [invoiceDetail, setInvoiceDetail] = useState<Invoice | null>(null);
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [checkoutStudent, setCheckoutStudent] = useState<Student | null>(null);
  const [transferStudent, setTransferStudent] = useState<Student | null>(null);
  const [dispatchTicket, setDispatchTicket] = useState<MaintenanceTicket | null>(null);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate(ROUTES.AUTH.LOGIN);
  };

  // Sidebar badges
  const badges = useMemo(
    () => ({
      invoices: invoices.filter((i) => i.status !== 'paid').length,
      maintenance: tickets.filter((t) => t.status === 'new').length,
    }),
    [invoices, tickets]
  );
  const unreadNotifications = badges.invoices + badges.maintenance;

  // ---- Rooms handlers ----
  const openAddRoom = () => {
    setEditingRoom(null);
    setRoomModalOpen(true);
  };
  const openEditRoom = (room: Room) => {
    setEditingRoom(room);
    setRoomModalOpen(true);
  };
  const handleRoomSubmit = (data: RoomFormData) => {
    if (editingRoom) {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === editingRoom.id
            ? { ...r, ...data, occupiedBeds: r.occupiedBeds, totalBeds: r.totalBeds }
            : r
        )
      );
      showToast(`Đã lưu thay đổi cho phòng ${data.code}!`);
    } else {
      const beds = data.type === '4 giường' ? 4 : data.type === '6 giường' ? 6 : 8;
      const newRoom: Room = {
        id: `r-new-${roomSeq++}`,
        code: data.code,
        building: data.building,
        floor: data.floor,
        type: data.type,
        gender: data.gender,
        pricePerMonth: data.pricePerMonth,
        totalBeds: beds,
        occupiedBeds: 0,
        amenities: data.amenities,
        status: data.status === 'occupied' || data.status === 'full' ? 'available' : data.status,
      };
      setRooms((prev) => [newRoom, ...prev]);
      showToast(`Tạo phòng ${data.code} thành công với ${beds} giường (G01 đến G0${beds})!`);
    }
    setRoomModalOpen(false);
    setEditingRoom(null);
  };
  const handleDeleteRoom = () => {
    if (!deletingRoom) return;
    setRooms((prev) => prev.filter((r) => r.id !== deletingRoom.id));
    showToast(`Đã xóa vĩnh viễn phòng ${deletingRoom.code}.`);
    setDeletingRoom(null);
  };

  // ---- Students handlers ----
  const handleCheckoutStudent = () => {
    if (!checkoutStudent) return;
    setStudents((prev) =>
      prev.map((s) => (s.id === checkoutStudent.id ? { ...s, status: 'checked_out', roomBed: '—' } : s))
    );
    const bed = checkoutStudent.roomBed;
    setRooms((prev) =>
      prev.map((r) =>
        bed.startsWith(r.code)
          ? { ...r, occupiedBeds: Math.max(0, r.occupiedBeds - 1), status: 'occupied' }
          : r
      )
    );
    showToast(
      `Đã hoàn cọc ${new Intl.NumberFormat('vi-VN').format(checkoutStudent.deposit - 215000)} đ cho ${checkoutStudent.name}. Giường ${bed} về trạng thái TRỐNG.`
    );
    setCheckoutStudent(null);
  };
  const handleTransferStudent = (roomCode: string) => {
    if (!transferStudent) return;
    const oldRoom = transferStudent.roomBed.split(' - ')[0];
    const bed = transferStudent.roomBed.split(' - ')[1] ?? 'G01';
    const newRoomBed = `${roomCode} - ${bed}`;
    setStudents((prev) =>
      prev.map((s) => (s.id === transferStudent.id ? { ...s, roomBed: newRoomBed } : s))
    );
    setRooms((prev) =>
      prev.map((r) => {
        if (r.code === oldRoom) return { ...r, occupiedBeds: Math.max(0, r.occupiedBeds - 1) };
        if (r.code === roomCode) return { ...r, occupiedBeds: r.occupiedBeds + 1 };
        return r;
      })
    );
    showToast(`Đã chuyển ${transferStudent.name} sang ${newRoomBed}.`);
    setTransferStudent(null);
  };

  // ---- Contracts handlers ----
  const handleExtend = (contract: Contract) => {
    setContracts((prev) =>
      prev.map((c) =>
        c.id === contract.id
          ? { ...c, status: 'active', endDate: contract.endDate.replace(/(\d{4})$/, (y) => String(Number(y) + 1)) }
          : c
      )
    );
    setStudents((prev) =>
      prev.map((s) =>
        s.id === contract.studentId ? { ...s, status: 'active' } : s
      )
    );
    showToast(`Đã gia hạn hợp đồng ${contract.id} thêm 1 năm cho ${contract.studentName}!`);
  };
  const handleTerminate = (contract: Contract) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === contract.id ? { ...c, status: 'terminated' } : c))
    );
    showToast(`Đã hủy hợp đồng ${contract.id}.`);
  };

  // ---- Invoices handlers ----
  const handleMarkPaid = (invoice: Invoice) => {
    setInvoices((prev) =>
      prev.map((i) =>
        i.id === invoice.id
          ? { ...i, status: 'paid', paidAt: new Date().toLocaleString('vi-VN'), overdueDays: undefined }
          : i
      )
    );
    showToast(`Đã gạch nợ thành công cho hóa đơn ${invoice.id} (nhận tiền mặt).`);
  };
  const handleCreateInvoice = (invoice: Invoice) => {
    invoiceSeq += 1;
    setInvoices((prev) => [{ ...invoice, id: invoice.id || `INV-2611-${invoiceSeq}` }, ...prev]);
    setCreateInvoiceOpen(false);
    showToast(`Đã phát hành hóa đơn ${invoice.id || 'mới'} - tổng ${new Intl.NumberFormat('vi-VN').format(invoice.total)} đ, kèm mã VietQR động.`);
  };

  // ---- Maintenance handlers ----
  const handleDispatch = (ticket: MaintenanceTicket, data?: { technician: string; note: string; deadline: string }) => {
    const tech = data?.technician ?? ticket.assignee;
    if (!tech) {
      setDispatchTicket(ticket);
      return;
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticket.id
          ? {
              ...t,
              assignee: tech,
              status: 'assigned',
              note: data?.note ?? t.note,
              deadline: data?.deadline ?? t.deadline,
            }
          : t
      )
    );
    setDispatchTicket(null);
    showToast(`Đã giao việc ${ticket.id} cho ${tech}. Phiếu chuyển trạng thái ĐÃ GIAO VIỆC.`);
  };
  const handleUpdateTicketStatus = (ticket: MaintenanceTicket, status: MaintenanceStatus) => {
    setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status } : t)));
    const labels: Record<MaintenanceStatus, string> = {
      new: 'CHỜ GIAO',
      assigned: 'ĐÃ GIAO VIỆC',
      in_progress: 'ĐANG SỬA',
      completed: 'ĐÃ XONG - ĐÃ NGHIỆM THU',
    };
    showToast(`Phiếu ${ticket.id} chuyển trạng thái ${labels[status]}.`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800 antialiased">
      <AdminHeader
        profile={ADMIN_PROFILE}
        currentTabName={TAB_TITLES[activeTab]}
        unreadNotifications={unreadNotifications}
        onToggleSidebar={() => setIsSidebarMobileOpen((prev) => !prev)}
        onOpenChangePassword={() => setChangePasswordOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex w-full flex-1 min-w-0">
        <AdminSidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setIsSidebarMobileOpen(false);
          }}
          badges={badges}
          mobileOpen={isSidebarMobileOpen}
          onCloseMobile={() => setIsSidebarMobileOpen(false)}
        />

        <main className="flex min-w-0 flex-1 flex-col items-center p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {/* Toast */}
            {toastMessage && (
              <div
                role="status"
                className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-xs animate-in fade-in duration-200"
              >
                <span>{toastMessage}</span>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  aria-label="Đóng thông báo"
                  className="ml-3 text-emerald-600 hover:text-emerald-900"
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === 'dashboard' && (
              <DashboardTab
                rooms={rooms}
                invoices={invoices}
                tickets={tickets}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}
            {activeTab === 'rooms' && (
              <RoomsTab
                rooms={rooms}
                onAddRoom={openAddRoom}
                onEditRoom={openEditRoom}
                onDeleteRoom={setDeletingRoom}
                onExport={() => showToast('Đã xuất danh sách phòng ra file Excel (mô phỏng).')}
              />
            )}
            {activeTab === 'students' && (
              <StudentsTab
                students={students}
                onViewProfile={setProfileStudent}
                onTransferRoom={setTransferStudent}
                onCheckout={setCheckoutStudent}
                onExport={() => showToast('Đã xuất danh sách sinh viên ra file Excel (mô phỏng).')}
              />
            )}
            {activeTab === 'contracts' && (
              <ContractsTab
                contracts={contracts}
                onExtend={handleExtend}
                onTerminate={handleTerminate}
              />
            )}
            {activeTab === 'invoices' && (
              <InvoicesTab
                invoices={invoices}
                onCreateInvoice={() => setCreateInvoiceOpen(true)}
                onViewInvoice={setInvoiceDetail}
                onMarkPaid={handleMarkPaid}
                onRemindAll={() => showToast('Đã gửi thông báo nhắc nợ hàng loạt qua push & email!')}
                onExport={() => showToast('Đã xuất danh sách hóa đơn ra file Excel (mô phỏng).')}
              />
            )}
            {activeTab === 'maintenance' && (
              <MaintenanceTab
                tickets={tickets}
                onDispatch={(t) => handleDispatch(t)}
                onUpdateStatus={handleUpdateTicketStatus}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <RoomModal
        key={`${roomModalOpen}-${editingRoom?.id ?? 'new'}`}
        isOpen={roomModalOpen}
        onClose={() => {
          setRoomModalOpen(false);
          setEditingRoom(null);
        }}
        onSubmit={handleRoomSubmit}
        existingRoom={editingRoom}
        existingCodes={rooms.map((r) => r.code)}
      />

      <Modal
        isOpen={!!deletingRoom}
        onClose={() => setDeletingRoom(null)}
        title={`Xóa phòng ${deletingRoom?.code ?? ''}`}
        description="Hành động này không thể hoàn tác"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-600">
            Bạn có chắc chắn muốn xóa vĩnh viễn phòng{' '}
            <span className="font-mono font-bold text-slate-900">{deletingRoom?.code}</span>? Tất cả dữ liệu
            giường và lịch sử của phòng sẽ bị xóa.
          </p>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => setDeletingRoom(null)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleDeleteRoom}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700"
          >
            Xóa vĩnh viễn
          </button>
        </div>
      </Modal>

      <InvoiceDetailModal
        isOpen={!!invoiceDetail}
        onClose={() => setInvoiceDetail(null)}
        invoice={invoiceDetail}
        onMarkPaid={handleMarkPaid}
      />

      <CreateInvoiceModal
        key={String(createInvoiceOpen)}
        isOpen={createInvoiceOpen}
        onClose={() => setCreateInvoiceOpen(false)}
        students={students}
        onSubmit={handleCreateInvoice}
      />

      <StudentProfileModal
        isOpen={!!profileStudent}
        onClose={() => setProfileStudent(null)}
        student={profileStudent}
        onTransferRoom={setTransferStudent}
        onCheckout={setCheckoutStudent}
      />

      <CheckoutModal
        isOpen={!!checkoutStudent}
        onClose={() => setCheckoutStudent(null)}
        student={checkoutStudent}
        availableRooms={rooms}
        onConfirmCheckout={handleCheckoutStudent}
        onConfirmTransfer={handleTransferStudent}
        mode="checkout"
      />

      <CheckoutModal
        isOpen={!!transferStudent}
        onClose={() => setTransferStudent(null)}
        student={transferStudent}
        availableRooms={rooms}
        onConfirmCheckout={() => {}}
        onConfirmTransfer={handleTransferStudent}
        mode="transfer"
      />

      <DispatchModal
        key={`${!!dispatchTicket}-${dispatchTicket?.id ?? ''}`}
        isOpen={!!dispatchTicket}
        onClose={() => setDispatchTicket(null)}
        ticket={dispatchTicket}
        onSubmit={(data) => dispatchTicket && handleDispatch(dispatchTicket, data)}
      />

      {/* Change password (simple placeholder reusing common Modal) */}
      <Modal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
        title="Đổi mật khẩu"
        description="Nhập mật khẩu mới cho tài khoản quản trị"
      >
        <div className="space-y-3 p-5">
          <div>
            <label htmlFor="old-pass" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Mật khẩu hiện tại
            </label>
            <input
              id="old-pass"
              type="password"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label htmlFor="new-pass" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Mật khẩu mới
            </label>
            <input
              id="new-pass"
              type="password"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => setChangePasswordOpen(false)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => {
              setChangePasswordOpen(false);
              showToast('Đã đổi mật khẩu thành công!');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700"
          >
            <KeyRound className="size-3.5" />
            Lưu mật khẩu mới
          </button>
        </div>
      </Modal>
    </div>
  );
}
