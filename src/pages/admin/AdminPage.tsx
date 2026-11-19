import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { AdminSidebar } from "../../components/layouts/AdminSidebar";
import { AdminHeader } from "../../components/layouts/AdminHeader";
import { Toast } from "../../components/common/Toast";
import { OnboardModal } from "../../components/admin/OnboardModal";
import { mockStore } from "../../services/mockData";
import { ROUTES } from "../../utils/routes";

export interface AdminLayoutContextType {
  showToast: (m: string) => void;
  openOnboard: () => void;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  useEffect(() => {
    return mockStore.subscribe(() => {
      setSnapshot(mockStore.getSnapshot());
    });
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);

  const handleLogout = () => {
    navigate(ROUTES.AUTH.LOGIN);
  };

  const handleHeaderNavigate = (target: string) => {
    if (target.startsWith("/")) {
      navigate(target);
      return;
    }
    const map: Record<string, string> = {
      "Bảng điều khiển": ROUTES.ADMIN_PAGES.DASHBOARD,
      "Phòng & giường": ROUTES.ADMIN_PAGES.ROOMS,
      "Người thuê": ROUTES.ADMIN_PAGES.TENANTS,
      "Phương tiện": ROUTES.ADMIN_PAGES.VEHICLES,
      "Hợp đồng": ROUTES.ADMIN_PAGES.CONTRACTS,
      "Hóa đơn": ROUTES.ADMIN_PAGES.INVOICES,
      "Tài chính": ROUTES.ADMIN_PAGES.FINANCE,
      "Sự cố kỹ thuật": ROUTES.ADMIN_PAGES.TICKETS,
      "Sự cố & kỷ luật": ROUTES.ADMIN_PAGES.TICKETS,
      "Vi phạm nội quy": ROUTES.ADMIN_PAGES.VIOLATIONS,
      "Kỹ thuật viên": ROUTES.ADMIN_PAGES.TECHNICIANS,
    };
    navigate(map[target] || ROUTES.ADMIN_PAGES.DASHBOARD);
  };

  const pendingInvoices = snapshot.invoices.filter((i) => i.status !== "Đã thu").length;
  const openTickets = snapshot.tickets.filter((t) => t.status !== "Hoàn thành").length;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans text-slate-800">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        pendingInvoicesCount={pendingInvoices}
        openTicketsCount={openTickets}
      />

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <AdminHeader
          onOpenSidebar={() => setSidebarOpen(true)}
          onNavigate={handleHeaderNavigate}
          onLogout={handleLogout}
          showToast={showToast}
          invoices={snapshot.invoices}
          notices={snapshot.notices}
          onOpenOnboarding={() => setOnboardingOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet
            context={{
              showToast,
              openOnboard: () => setOnboardingOpen(true),
            } satisfies AdminLayoutContextType}
          />
        </main>
      </div>

      {onboardingOpen && (
        <OnboardModal
          rooms={snapshot.rooms}
          onClose={() => setOnboardingOpen(false)}
          showToast={showToast}
        />
      )}

      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </div>
  );
}
