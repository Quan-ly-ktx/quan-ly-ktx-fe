import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/routes';
import UserHeader from '../../components/user/UserHeader';
import UserSidebar, { type UserTabType } from '../../components/user/UserSidebar';
import MyRoomTab from '../../components/user/tabs/MyRoomTab';
import InvoicesTab from '../../components/user/tabs/InvoicesTab';
import VehiclesTab from '../../components/user/tabs/VehiclesTab';
import MaintenanceTab from '../../components/user/tabs/MaintenanceTab';

import ExtendContractModal from '../../components/user/modals/ExtendContractModal';
import RoomTransferModal from '../../components/user/modals/RoomTransferModal';
import CheckoutModal from '../../components/user/modals/CheckoutModal';
import ChangePasswordModal from '../../components/user/modals/ChangePasswordModal';

export default function UserPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<UserTabType>('room');
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);

  // Modals
  const [isExtendOpen, setIsExtendOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // Notification Banner for user actions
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

  const tabTitles: Record<UserTabType, string> = {
    room: 'Phòng của tôi',
    invoices: 'Hóa đơn',
    vehicles: 'Phương tiện',
    maintenance: 'Báo hỏng vật tư',
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800 antialiased">
      {/* Top Navigation Bar */}
      <UserHeader
        currentTabName={tabTitles[activeTab]}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onLogout={handleLogout}
        onToggleSidebar={() => setIsSidebarMobileOpen((prev) => !prev)}
      />

      {/* Main Body with Sidebar + Content */}
      <div className="flex flex-1 w-full min-w-0">
        {/* Left Sidebar (Desktop fixed rail & Mobile drawer) */}
        <UserSidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setIsSidebarMobileOpen(false);
          }}
          onLogout={handleLogout}
          invoiceCount={1}
          maintenanceCount={1}
          mobileOpen={isSidebarMobileOpen}
          onCloseMobile={() => setIsSidebarMobileOpen(false)}
        />

        {/* Content Area - Perfectly centered on any zoom or resolution */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 w-full flex flex-col items-center">
          <div className="w-full max-w-6xl xl:max-w-7xl mx-auto">
            {/* Action toast notification */}
            {toastMessage && (
              <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-xs animate-in fade-in duration-200">
                <span>{toastMessage}</span>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  className="ml-3 text-emerald-600 hover:text-emerald-900"
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === 'room' && (
              <MyRoomTab
                onOpenExtendContract={() => setIsExtendOpen(true)}
                onOpenRoomTransfer={() => setIsTransferOpen(true)}
                onOpenCheckout={() => setIsCheckoutOpen(true)}
                onNavigateToVehicles={() => setActiveTab('vehicles')}
              />
            )}

            {activeTab === 'invoices' && <InvoicesTab />}

            {activeTab === 'vehicles' && <VehiclesTab />}

            {activeTab === 'maintenance' && <MaintenanceTab />}
          </div>
        </main>
      </div>

      {/* Action Modals */}
      <ExtendContractModal
        isOpen={isExtendOpen}
        onClose={() => setIsExtendOpen(false)}
        onSubmit={({ extensionYears }) => {
          showToast(`Đã gửi yêu cầu gia hạn thêm ${extensionYears} năm thành công!`);
        }}
      />

      <RoomTransferModal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        onSubmit={(roomId) => {
          showToast(`Đã gửi yêu cầu chuyển sang phòng ${roomId}. Quản lý sẽ liên hệ xem xét!`);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmit={(option) => {
          showToast(
            option === 'end_contract'
              ? 'Đã đăng ký trả phòng vào ngày hết hạn hợp đồng (01/09/2027).'
              : 'Đã gửi yêu cầu trả phòng sớm (15/11/2026). Quản lý sẽ hướng dẫn thủ tục thanh lý.'
          );
        }}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
}
