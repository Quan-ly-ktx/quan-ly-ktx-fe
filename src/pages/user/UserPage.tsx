import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Icon, type IconName } from "../../components/common/Icons";
import { Drawer } from "../../components/common/Drawer";
import { Toast } from "../../components/common/Toast";
import { AccountMenu } from "../../components/common/AccountMenu";
import { ROUTES } from "../../utils/routes";
import { mockStore, invoicesForTenant } from "../../services/mockData";
import type {
  TenantRecord,
  Invoice,
  TenantVehicle,
} from "../../types/dorm";
import {
  PaymentQrModal,
  UploadProofModal,
  RegisterVehicleModal,
  ChangeVehicleModal,
  NewTicketModal,
  RoomTabView,
  InvoicesTabView,
  VehiclesTabView,
  ReportTabView,
  ViolationsTabView,
} from "../../components/user";

type Page = "room" | "invoices" | "vehicles" | "report" | "violations";

export default function UserPage() {
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [page, setPage] = useState<Page>("room");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [proofModal, setProofModal] = useState<Invoice | null>(null);
  const [newVehicleModal, setNewVehicleModal] = useState(false);
  const [changeVehicleModal, setChangeVehicleModal] = useState<TenantVehicle | null>(null);
  const [newTicketModal, setNewTicketModal] = useState(false);

  useEffect(() => {
    return mockStore.subscribe(() => {
      setSnapshot(mockStore.getSnapshot());
    });
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);

  // Default logged in tenant: Nguyễn Văn An (T-1001)
  const tenant: TenantRecord = snapshot.tenants.find((t) => t.id === "T-1001") || snapshot.tenants[0];
  const myInvoices = invoicesForTenant(snapshot.invoices, tenant.id, snapshot.contracts);
  const myVehicles = snapshot.vehicles.filter((v) => v.tenantId === tenant.id);
  const myTickets = snapshot.tickets.filter((t) => t.reporterTenantId === tenant.id || t.reporter === tenant.name);
  const myViolations = snapshot.violations.filter((v) => v.tenantId === tenant.id || v.tenantName === tenant.name);
  const activeContract = snapshot.contracts.find((c) => c.tenantId === tenant.id && c.status !== "Đã thanh lý");
  const roommates = snapshot.tenants.filter((t) => t.room === tenant.room && t.id !== tenant.id && t.status !== "Đã trả phòng");

  const unreadNoticesCount = snapshot.notices.filter((n) => !n.read).length;
  const pendingInvoicesCount = myInvoices.filter((i) => i.status !== "Đã thu").length;

  const initials = tenant.name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const navItems: { id: Page; label: string; icon: IconName; badge?: number }[] = [
    { id: "room", label: "Phòng của tôi", icon: "bed" },
    { id: "invoices", label: "Hóa đơn", icon: "invoice", badge: pendingInvoicesCount || undefined },
    { id: "vehicles", label: "Phương tiện", icon: "clipboard" },
    { id: "report", label: "Báo hỏng vật tư", icon: "tools" },
    { id: "violations", label: "Vi phạm nội quy", icon: "alert", badge: myViolations.length || undefined },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="grid size-8 place-items-center rounded-xs bg-brand-500 text-white font-bold text-xs shadow-xs">
            <Icon name="building" className="size-4" />
          </div>
          <div>
            <span className="font-heading text-sm font-bold text-slate-900 leading-tight block">KTX Hub</span>
            <span className="text-2xs text-slate-400">Cổng thông tin người thuê</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button
            type="button"
            aria-label="Thông báo"
            className="relative grid size-8 place-items-center rounded-sm text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            onClick={() => setNotificationsOpen(true)}
          >
            <Icon name="bell" className="size-4" />
            {unreadNoticesCount > 0 && (
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-600 ring-2 ring-white" />
            )}
          </button>

          {/* Account Menu */}
          <AccountMenu
            initials={initials}
            name={tenant.name}
            subtitle={`Phòng ${tenant.room} · ${tenant.bed}`}
            onLogout={() => navigate(ROUTES.AUTH.LOGIN)}
            showToast={showToast}
          />
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex max-w-6xl w-full mx-auto px-4 py-4 sm:py-6 gap-6">
        {/* Desktop Sidebar Nav */}
        <aside className="hidden md:flex w-56 flex-col gap-1 shrink-0">
          <div className="rounded-sm border border-slate-200 bg-white p-2 shadow-xs grid gap-1">
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xs text-xs font-semibold cursor-pointer transition-colors ${
                    active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon name={item.icon} className={`size-4 ${active ? "text-brand-600" : "text-slate-400"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="rounded-full bg-red-500 text-white px-1.5 py-0.2 text-2xs font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Active Contract Card */}
          <div className="mt-3 rounded-sm border border-slate-200 bg-white p-3 text-xs shadow-xs">
            <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Hợp đồng hiện hành</span>
            <p className="mt-1 font-bold text-slate-900 truncate">{activeContract?.id || "Chưa có hợp đồng"}</p>
            <p className="text-2xs text-slate-500 mt-0.5">Hiệu lực đến: {tenant.end}</p>
          </div>
        </aside>

        {/* Content Tabs */}
        <main className="flex-1 min-w-0 pb-16 md:pb-0">
          {page === "room" && (
            <RoomTabView tenant={tenant} roommates={roommates} activeContract={activeContract} />
          )}

          {page === "invoices" && (
            <InvoicesTabView
              invoices={myInvoices}
              onPay={(inv) => setSelectedInvoice(inv)}
              onUploadProof={(inv) => setProofModal(inv)}
            />
          )}

          {page === "vehicles" && (
            <VehiclesTabView
              vehicles={myVehicles}
              onRegister={() => setNewVehicleModal(true)}
              onChangeVehicle={(v) => setChangeVehicleModal(v)}
            />
          )}

          {page === "report" && (
            <ReportTabView
              tickets={myTickets}
              onOpenNewModal={() => setNewTicketModal(true)}
            />
          )}

          {page === "violations" && (
            <ViolationsTabView violations={myViolations} />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex h-14 bg-white border-t border-slate-200 justify-around items-center px-1">
        {navItems.map((item) => {
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-2xs font-semibold cursor-pointer ${
                active ? "text-brand-600" : "text-slate-400"
              }`}
            >
              <div className="relative">
                <Icon name={item.icon} className="size-4" />
                {item.badge ? (
                  <span className="absolute -top-1 -right-2 size-2 rounded-full bg-red-600" />
                ) : null}
              </div>
              <span className="truncate max-w-[60px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* VietQR Modal */}
      {selectedInvoice && (
        <PaymentQrModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onUploadProof={() => {
            const inv = selectedInvoice;
            setSelectedInvoice(null);
            setProofModal(inv);
          }}
        />
      )}

      {/* Upload Proof Modal */}
      {proofModal && (
        <UploadProofModal
          invoice={proofModal}
          onClose={() => setProofModal(null)}
          showToast={showToast}
        />
      )}

      {/* Register Vehicle Modal */}
      {newVehicleModal && (
        <RegisterVehicleModal
          tenant={tenant}
          onClose={() => setNewVehicleModal(false)}
          showToast={showToast}
        />
      )}

      {/* Change Vehicle Modal */}
      {changeVehicleModal && (
        <ChangeVehicleModal
          vehicle={changeVehicleModal}
          onClose={() => setChangeVehicleModal(null)}
          showToast={showToast}
        />
      )}

      {/* New Maintenance Ticket Modal */}
      {newTicketModal && (
        <NewTicketModal
          tenant={tenant}
          onClose={() => setNewTicketModal(false)}
          showToast={showToast}
        />
      )}

      {/* Notifications Drawer */}
      {notificationsOpen && (
        <Drawer
          title="Thông báo cá nhân"
          subtitle="Hộp thư cư dân KTX"
          onClose={() => setNotificationsOpen(false)}
        >
          <div className="grid gap-3">
            {snapshot.notices.map((n) => (
              <div key={n.id} className="rounded-sm border border-slate-200 p-3 bg-white text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-900">{n.title}</h4>
                  <span className="text-2xs text-slate-400">{n.time}</span>
                </div>
                <p className="mt-1 text-slate-600 text-2xs leading-relaxed">{n.body}</p>
              </div>
            ))}
          </div>
        </Drawer>
      )}

      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </div>
  );
}
