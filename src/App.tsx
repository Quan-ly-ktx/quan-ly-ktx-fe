import { useState, useEffect } from "react";
import { Toast } from "./components/common/Toast.tsx";
import { Icon } from "./components/common/Icon.tsx";
import { LoginPage } from "./pages/auth/LoginPage.tsx";
import { TenantPortal } from "./pages/tenant/TenantPortalPage.tsx";
import { TechnicianApp } from "./pages/technician/TechnicianPage.tsx";
import {
  AdminShell,
  DashboardPage,
  RoomsPage,
  TenantsPage,
  VehiclesPage,
  ContractsPage,
  InvoicesPage,
  FinancialPage,
  IncidentsPage,
  TechnicianAccountsPage,
  QuickModals,
  type QuickKind,
} from "./pages/admin/index.ts";
import type { Priority, Ticket } from "./types/incident.ts";
import type { Role, UserProfile, LoginRequest } from "./types/auth.ts";
import type {
  ContractDocumentRecord,
  OnboardingInput,
  OnboardingResult,
  TenantVehicle,
  TenantRecord,
} from "./types/tenant.ts";
import type { FacilityExpense, Invoice } from "./types/invoice.ts";
import type { RoomRecord, BedStatus } from "./types/room.ts";
import { dormService } from "./services/dormService.ts";
import { getMockSnapshot, subscribeMockSnapshot } from "./services/mock/mockStore.ts";
import { demoLogin, demoLogout } from "./services/mock/mockAuth.ts";

export default function App() {
  const [role, setRole] = useState<Role | null>("manager");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const state = getMockSnapshot();
    const acc = state.accounts.find((a) => a.role === "manager");
    return {
      name: acc?.name ?? "Quản lý KTX",
      email: acc?.identifier ?? "manager@gmail.com",
      role: "manager",
      staffId: "demo-manager-staff",
    };
  });

  const [simClock, setSimClock] = useState(() => dormService.getBusinessDate());
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (message: string) => setToast(message);
  const closeToast = () => setToast(null);

  const [snapshot, setSnapshot] = useState(() => getMockSnapshot());
  useEffect(() => {
    return subscribeMockSnapshot(() => {
      setSnapshot(getMockSnapshot());
    });
  }, []);

  const {
    rooms,
    tenants,
    invoices,
    tickets,
    contracts,
    vehicles,
    expenses,
    vehicleChangeRequests = [],
  } = snapshot;

  const [activeNav, setActiveNav] = useState("Bảng điều khiển");
  const [quick, setQuick] = useState<QuickKind | null>(null);
  const [onboardSlot, setOnboardSlot] = useState<{ roomId: string; bedId: string } | null>(null);

  const handleLogin = (roleOrCredentials: Role | LoginRequest) => {
    if (typeof roleOrCredentials === "string") {
      const r = roleOrCredentials as Role;
      setRole(r);
      const state = getMockSnapshot();
      const acc = state.accounts.find((a) => a.role === r);
      setCurrentUser(
        acc
          ? {
              name: acc.name,
              email: acc.identifier,
              role: r,
              tenantId: acc.tenantId,
              staffId: acc.staffId,
            }
          : null,
      );
    } else {
      const cred = roleOrCredentials;
      demoLogin(cred)
        .then((res) => {
          setRole(res.role);
          setCurrentUser({
            name: res.name,
            email: cred.identifier,
            role: res.role,
            tenantId: res.tenantId,
            staffId: res.staffId,
            residentStatus: res.residentStatus,
          });
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : "Đăng nhập thất bại");
        });
    }
  };

  const handleLogout = () => {
    demoLogout();
    setRole(null);
    setCurrentUser(null);
  };

  const handleSetSimDate = async (target: "01" | "25" | "end") => {
    const base = new Date();
    const year = base.getFullYear();
    const month = base.getMonth() + 1;
    const pad = (n: number) => String(n).padStart(2, "0");
    let targetDate = "";
    if (target === "01") {
      targetDate = `${year}-${pad(month)}-01`;
    } else if (target === "25") {
      targetDate = `${year}-${pad(month)}-25`;
    } else {
      const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      targetDate = `${year}-${pad(month)}-${pad(lastDay)}`;
    }
    dormService.setBusinessDate(targetDate);
    setSimClock(targetDate);
    showToast(`Đã chuyển ngày mô phỏng sang ${targetDate}`);
    setSnapshot(getMockSnapshot());
  };

  const handleNav = (label: string) => {
    setActiveNav(label);
  };

  const handleAssignTicket = async (
    id: string,
    tech?: string,
    priority?: Priority,
    deadline?: string,
  ) => {
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket || ticket.status === "Hoàn thành")
      throw new Error("Phiếu không còn có thể phân công");
    await dormService.updateTicket(
      id,
      {
        ...(tech ? { assigneeStaffId: tech } : {}),
        ...(tech && ticket.status === "Chưa phân công"
          ? { status: "Mới giao" as const }
          : {}),
        ...(priority ? { priority } : {}),
        ...(deadline ? { deadline } : {}),
      },
      currentUser?.staffId,
    );
  };

  const toastNode = toast ? <Toast message={toast} onClose={closeToast} /> : null;

  if (!role) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        {toastNode}
      </>
    );
  }

  if (role === "tenant") {
    const tenant = currentUser?.tenantId
      ? tenants.find((item) => item.id === currentUser.tenantId)
      : undefined;
    if (!tenant) {
      return (
        <main>
          <p>Không thể xác định hồ sơ người thuê.</p>
          <button type="button" onClick={() => void handleLogout()}>
            Đăng xuất
          </button>
          {toastNode}
        </main>
      );
    }
    return (
      <>
        <TenantPortal
          tenant={tenant}
          tenants={tenants}
          tickets={tickets}
          contracts={contracts}
          invoices={invoices}
          onSubmitInvoiceProof={async (id, tenantId, proof) => {
            await dormService.submitInvoiceProof(id, tenantId, proof);
          }}
          vehicles={vehicles}
          vehicleChangeRequests={vehicleChangeRequests}
          onCreateVehicle={async (v) => {
            await dormService.registerVehicle(v);
          }}
          onRequestVehicleChange={async (inp) => {
            await dormService.requestVehicleChange(inp);
          }}
          onCreateTicket={async (t) => {
            return await dormService.createTicket(t);
          }}
          onLogout={handleLogout}
          onUpdateTenantProfile={async (id, prof, role) => {
            return await dormService.updateTenantProfile(id, prof, role);
          }}
          showToast={showToast}
        />
        {toastNode}
      </>
    );
  }

  if (role === "technician") {
    return (
      <>
        <TechnicianApp
          onLogout={handleLogout}
          onUpdate={(id, patch) =>
            dormService.updateTicket(id, patch, currentUser?.staffId)
          }
          showToast={showToast}
          tickets={tickets}
          staffId={currentUser?.staffId}
        />
        {toastNode}
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900">
      <AdminShell
        activeNav={activeNav}
        onNavigate={handleNav}
        onLogout={handleLogout}
        showToast={showToast}
        invoices={invoices}
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-700">Mock Mode:</span>
              <span className="rounded-sm bg-brand-50 px-2 py-0.5 font-mono font-bold text-brand-700 border border-brand-100">
                Ngày mô phỏng: {simClock}
              </span>
              <span className="text-slate-400">·</span>
              <button
                type="button"
                className="rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100 active:translate-y-[1px]"
                onClick={() => handleSetSimDate("01")}
              >
                Ngày 01 (Onboarding)
              </button>
              <button
                type="button"
                className="rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100 active:translate-y-[1px]"
                onClick={() => handleSetSimDate("25")}
              >
                Ngày 25 (Hóa đơn)
              </button>
              <button
                type="button"
                className="rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100 active:translate-y-[1px]"
                onClick={() => handleSetSimDate("end")}
              >
                Cuối tháng
              </button>
              <span className="text-slate-400">·</span>
              <label className="flex items-center gap-1 text-slate-600">
                Chọn ngày:
                <input
                  type="date"
                  className="rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700 outline-none focus:border-brand-500"
                  value={simClock}
                  onChange={(e) => {
                    if (e.target.value) {
                      dormService.setBusinessDate(e.target.value);
                      setSimClock(e.target.value);
                      showToast(`Đã chuyển ngày mô phỏng sang ${e.target.value}`);
                      setSnapshot(getMockSnapshot());
                    }
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              className="rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100 active:translate-y-[1px]"
              onClick={async () => {
                await dormService.resetMockData();
                dormService.setBusinessDate(undefined);
                setSimClock(dormService.getBusinessDate());
                setSnapshot(getMockSnapshot());
                showToast("Đã khôi phục dữ liệu demo ban đầu.");
              }}
            >
              Khôi phục dữ liệu demo
            </button>
          </div>

          {activeNav === "Bảng điều khiển" && (
            <DashboardPage
              invoices={invoices}
              rooms={rooms}
              tenants={tenants}
              tickets={tickets}
              contracts={contracts}
              onNavigate={handleNav}
              onOpenQuick={setQuick}
              showToast={showToast}
            />
          )}

          {activeNav === "Phòng & Giường" && (
            <RoomsPage
              rooms={rooms}
              tenants={tenants}
              contracts={contracts}
              onRoomsChange={async (r) => {
                await dormService.saveRooms(r);
              }}
              onCreateRoom={(r) => dormService.createRoom(r)}
              onUpdateRoom={(id, r) => dormService.updateRoom(id, r)}
              onDeleteRoom={(id) => dormService.deleteRoom(id)}
              onDeleteMistakenRoom={(id) => dormService.deleteMistakenRoom(id)}
              onArchiveRoom={(id) => dormService.archiveRoom(id)}
              onRestoreRoom={(id) => dormService.restoreRoom(id)}
              onUpdateBedStatus={(id, s) => dormService.updateBedStatus(id, s)}
              onQuickOnboard={(roomCode, bedCode) => {
                const targetRoom = rooms.find((item) => item.code === roomCode);
                const targetBed = targetRoom?.bedOverrides?.[bedCode];
                if (targetRoom && targetBed) {
                  setOnboardSlot({ roomId: targetRoom.id, bedId: targetBed.id });
                }
                setActiveNav("Người thuê");
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "Người thuê" && (
            <TenantsPage
              tenants={tenants}
              rooms={rooms}
              contracts={contracts}
              invoices={invoices}
              onOnboard={(inp) => dormService.onboard(inp)}
              onUpdateTenantProfile={(id, prof, role) =>
                dormService.updateTenantProfile(id, prof, role)
              }
              initialSlot={onboardSlot}
              onClearInitialSlot={() => setOnboardSlot(null)}
              showToast={showToast}
            />
          )}

          {activeNav === "Phương tiện" && (
            <VehiclesPage
              vehicles={vehicles}
              tenants={tenants}
              vehicleChangeRequests={vehicleChangeRequests}
              managerStaffId={currentUser?.staffId ?? "mgr-1"}
              onIssueVehicleCard={async (id: string, code: string, staffId: string) => {
                await dormService.issueVehicleCard(id, code, staffId);
              }}
              onRevokeVehicle={async (id: string, staffId: string) => {
                await dormService.revokeVehicle(id, staffId);
              }}
              onRejectVehicle={async (id: string, reason: string, staffId?: string) => {
                await dormService.rejectVehicle(id, reason, staffId);
              }}
              onApproveVehicleChangeRequest={async (id: string, staffId?: string) => {
                await dormService.approveVehicleChangeRequest(id, staffId);
              }}
              onRejectVehicleChangeRequest={async (id: string, reason: string, staffId?: string) => {
                await dormService.rejectVehicleChangeRequest(id, reason, staffId);
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "Hợp đồng" && (
            <ContractsPage
              contracts={contracts}
              onRenewContract={async (id: string, end: string) => {
                await dormService.renewContract(id, end);
              }}
              onCheckoutContract={async (id: string, status: "AVAILABLE" | "MAINTENANCE") => {
                await dormService.checkoutContract(id, status);
              }}
              onAddContractDocuments={async (id: string, docs: ContractDocumentRecord[]) => {
                await dormService.addContractDocuments(id, docs);
              }}
              onDeleteContractDocument={async (id: string, docId: string) => {
                await dormService.deleteContractDocument(id, docId);
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "Hóa đơn" && (
            <InvoicesPage
              records={invoices}
              invoices={invoices}
              tenants={tenants}
              managerStaffId={currentUser?.staffId ?? "mgr-1"}
              onIssueInvoices={async (period: string) => {
                return await dormService.issueInvoices(period);
              }}
              onConfirmPayment={(id: string, mgr: string) => dormService.confirmPayment(id, mgr)}
              onRejectInvoiceProof={async (id: string) => {
                await dormService.rejectInvoiceProof(id);
              }}
              onConfirmInvoiceProof={async (id: string, mgrId: string) => {
                await dormService.confirmInvoiceProof(id, mgrId);
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "Tài chính" && (
            <FinancialPage
              records={invoices}
              invoices={invoices}
              facilityExpenses={expenses}
              expenses={expenses}
              tickets={tickets}
              onCreateExpense={async (e: FacilityExpense) => {
                await dormService.createExpense(e);
              }}
              onUpdateExpense={async (id: string, e: FacilityExpense) => {
                await dormService.updateExpense(id, e);
              }}
              onDeleteExpense={async (id: string) => {
                await dormService.deleteExpense(id);
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "Sự cố & kỷ luật" && (
            <IncidentsPage
              tickets={tickets}
              tenants={tenants}
              onAssign={handleAssignTicket}
              showToast={showToast}
            />
          )}

          {activeNav === "Kỹ thuật viên" && (
            <TechnicianAccountsPage
              onOpenQuick={setQuick}
              showToast={showToast}
            />
          )}
        </div>
      </AdminShell>

      {quick && (
        <QuickModals
          kind={quick}
          tickets={tickets}
          onAssign={handleAssignTicket}
          onClose={() => setQuick(null)}
        />
      )}

      {toastNode}
    </div>
  );
}
