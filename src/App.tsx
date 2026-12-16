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
  ContractRecord,
  TenantVehicle,
  TenantRecord,
  VehicleChangeRequest,
} from "./types/tenant.ts";
import type { FacilityExpense, Invoice } from "./types/invoice.ts";
import type { RoomRecord, BedStatus } from "./types/room.ts";
import { authApi } from "./services/api/authApi.ts";
import { setTokens, clearTokens, getAccessToken, isTokenExpired } from "./services/api/tokens.ts";
import { useQueryClient } from "@tanstack/react-query";
import { useProfile } from "./services/api/authService.ts";
import { useTenants } from "./services/api/userService.ts";
import { useAdminVehicles } from "./services/api/vehicleService.ts";
import { useRoomMatrix } from "./services/api/roomService.ts";

const roleMap: Record<string, Role> = {
  MANAGER: "manager",
  TECHNICIAN: "technician",
  TENANT: "tenant",
};

export default function App() {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<Role | null>(() => (getAccessToken() ? "manager" : null));
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const accessToken = getAccessToken();
  const hasValidToken = !!accessToken && !isTokenExpired(accessToken);
  const { data: profile } = useProfile(hasValidToken);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (message: string) => setToast(message);
  const closeToast = () => setToast(null);

  const { data: tenants = [] } = useTenants(undefined, { enabled: hasValidToken });
  const { data: roomMatrix = [] } = useRoomMatrix(undefined, { enabled: hasValidToken });
  const [tickets] = useState<Ticket[]>([]);
  const [contracts] = useState<ContractRecord[]>([]);
  const [invoices] = useState<Invoice[]>([]);
  const [expenses] = useState<FacilityExpense[]>([]);
  const [vehicleChangeRequests] = useState<VehicleChangeRequest[]>([]);

  const [activeNav, setActiveNav] = useState("Bảng điều khiển");
  const [quick, setQuick] = useState<QuickKind | null>(null);
  const [onboardSlot, setOnboardSlot] = useState<{ roomId: string; bedId: string } | null>(null);

  useEffect(() => {
    if (profile) {
      const r = roleMap[profile.role] ?? "manager";
      setRole(r);
      setCurrentUser({
        name: profile.email,
        email: profile.email,
        role: r,
        userId: profile.id,
        tenantId: profile.tenantId,
        staffId: profile.staffId,
      });
    }
  }, [profile]);

  const handleLogin = async (roleOrCredentials: Role | LoginRequest) => {
    if (typeof roleOrCredentials === "string") {
      setRole(roleOrCredentials);
      return;
    }
    const cred = roleOrCredentials;
    const res = await authApi.login(cred);
    setTokens(res.accessToken, res.refreshToken);
    const r = roleMap[res.user.role] ?? "manager";
    setRole(r);
    setCurrentUser({
      name: res.user.email,
      email: res.user.email,
      role: r,
      userId: res.user.id,
      tenantId: res.user.tenantId,
      staffId: res.user.staffId,
    });
    queryClient.invalidateQueries({ queryKey: ["profile"] });
  };

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("ktx_refresh_token");
    clearTokens();
    if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
    await authApi.logoutAll().catch(() => {});
    queryClient.clear();
    setRole(null);
    setCurrentUser(null);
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
    // TODO: Replace with real API call when incident API is available
    console.log("Assign ticket", { id, tech, priority, deadline, staffId: currentUser?.staffId });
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
            // TODO: Replace with real API call when invoice API is available
            console.log("Submit invoice proof", { id, tenantId, proof });
          }}
          vehicleChangeRequests={vehicleChangeRequests}
          onCreateTicket={async (t) => {
            // TODO: Replace with real API call when incident API is available
            console.log("Create ticket", t);
            return t;
          }}
          onLogout={handleLogout}
          onUpdateTenantProfile={async (id, prof, role) => {
            // TODO: Replace with real API call when user profile API is available
            console.log("Update tenant profile", { id, prof, role });
            return { ...prof, id } as TenantRecord;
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
          onUpdate={async (id, patch) => {
            // TODO: Replace with real API call when incident API is available
            console.log("Update ticket", { id, patch, staffId: currentUser?.staffId });
          }}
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
        tenants={tenants}
        rooms={roomMatrix}
      >
        <div className="mx-auto max-w-[1280px]">
          {activeNav === "Bảng điều khiển" && (
            <DashboardPage
              invoices={invoices}
              rooms={roomMatrix}
              tenants={tenants}
              tickets={tickets}
              contracts={contracts}
              onNavigate={handleNav}
              onOpenQuick={setQuick}
              showToast={showToast}
            />
          )}

          {(activeNav === "Phòng & giường" || activeNav === "Phòng & Giường") && (
            <RoomsPage
              rooms={roomMatrix}
              tenants={tenants}
              contracts={contracts}
              onRoomsChange={async (r: RoomRecord[]) => {
                // TODO: Replace with real API call
                console.log("Save rooms", r);
              }}
              onCreateRoom={(r: RoomRecord) => {
                // TODO: Replace with real API call
                console.log("Create room", r);
              }}
              onUpdateRoom={(id: string, r: Partial<RoomRecord>) => {
                // TODO: Replace with real API call
                console.log("Update room", { id, r });
              }}
              onDeleteRoom={(id: string) => {
                // TODO: Replace with real API call
                console.log("Delete room", id);
              }}
              onDeleteMistakenRoom={(id: string) => {
                // TODO: Replace with real API call
                console.log("Delete mistaken room", id);
              }}
              onArchiveRoom={(id: string) => {
                // TODO: Replace with real API call
                console.log("Archive room", id);
              }}
              onRestoreRoom={(id: string) => {
                // TODO: Replace with real API call
                console.log("Restore room", id);
              }}
              onUpdateBedStatus={(id: string, s: BedStatus) => {
                // TODO: Replace with real API call
                console.log("Update bed status", { id, s });
              }}
              onQuickOnboard={(roomCode, bedCode) => {
                const targetRoom = roomMatrix.find((item) => item.code === roomCode);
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
              rooms={roomMatrix}
              invoices={invoices}
              initialSlot={onboardSlot}
              onClearInitialSlot={() => setOnboardSlot(null)}
              showToast={showToast}
            />
          )}

          {activeNav === "Phương tiện" && (
            <VehiclesPage
              tenants={tenants}
              managerStaffId={currentUser?.staffId ?? "mgr-1"}
              showToast={showToast}
            />
          )}

          {activeNav === "Hợp đồng" && (
            <ContractsPage
              contracts={contracts}
              onRenewContract={async (id: string, end: string) => {
                // TODO: Replace with real API call
                console.log("Renew contract", { id, end });
              }}
              onCheckoutContract={async (id: string, status: "AVAILABLE" | "MAINTENANCE") => {
                // TODO: Replace with real API call
                console.log("Checkout contract", { id, status });
              }}
              onAddContractDocuments={async (id: string, docs: ContractDocumentRecord[]) => {
                // TODO: Replace with real API call
                console.log("Add contract documents", { id, docs });
              }}
              onDeleteContractDocument={async (id: string, docId: string) => {
                // TODO: Replace with real API call
                console.log("Delete contract document", { id, docId });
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
                // TODO: Replace with real API call
                console.log("Issue invoices", period);
                return [];
              }}
              onConfirmPayment={(id: string, mgr: string) => {
                // TODO: Replace with real API call
                console.log("Confirm payment", { id, mgr });
              }}
              onRejectInvoiceProof={async (id: string) => {
                // TODO: Replace with real API call
                console.log("Reject invoice proof", id);
              }}
              onConfirmInvoiceProof={async (id: string, mgrId: string) => {
                // TODO: Replace with real API call
                console.log("Confirm invoice proof", { id, mgrId });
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
                // TODO: Replace with real API call
                console.log("Create expense", e);
              }}
              onUpdateExpense={async (id: string, e: FacilityExpense) => {
                // TODO: Replace with real API call
                console.log("Update expense", { id, e });
              }}
              onDeleteExpense={async (id: string) => {
                // TODO: Replace with real API call
                console.log("Delete expense", id);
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

          {(activeNav === "Kĩ thuật viên" || activeNav === "Kỹ thuật viên") && (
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
          tenants={tenants}
          rooms={roomMatrix}
        />
      )}

      {toastNode}
    </div>
  );
}
