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
import type { RoomRecord, BedStatus, RoomType, RoomGender } from "./types/room.ts";
import { authApi } from "./services/api/authApi.ts";
import { setTokens, clearTokens, getAccessToken, isTokenExpired, getRoleFromToken } from "./services/api/tokens.ts";
import { useQueryClient } from "@tanstack/react-query";
import { useProfile } from "./services/api/authService.ts";
import { useTenants } from "./services/api/userService.ts";
import { useAdminVehicles } from "./services/api/vehicleService.ts";
import { useRoomMatrix } from "./services/api/roomService.ts";
import {
  useAdminIncidents,
  useTechnicianIncidents,
  useTenantIncidents,
} from "./services/api/incidentService.ts";
import {
  useAdminContracts,
  useTenantMyContracts,
} from "./services/api/contractService.ts";
import { contractApi } from "./services/api/contractApi.ts";
import { toUiContract } from "./utils/contractMapper.ts";
import { incidentApi } from "./services/api/incidentApi.ts";
import {
  toApiIncidentPriority,
  toCreateIncidentRequest,
  toUiTicket,
} from "./utils/incidentMapper.ts";
import { env } from "./config/env.ts";

const roleMap: Record<string, Role> = {
  MANAGER: "manager",
  TECHNICIAN: "technician",
  TENANT: "tenant",
};

export default function App() {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<Role | null>(() => {
    const token = getAccessToken();
    if (!token || isTokenExpired(token)) return null;
    return getRoleFromToken(token);
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const hasValidToken = !!getAccessToken() && !isTokenExpired(getAccessToken());
  const { data: profile } = useProfile(hasValidToken);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (message: string) => setToast(message);
  const closeToast = () => setToast(null);

  const isManager = hasValidToken && role === "manager";
  const isTechnician = hasValidToken && role === "technician";
  const isTenant = hasValidToken && role === "tenant";
  const { data: tenantsData, refetch: refetchTenants } = useTenants(undefined, { enabled: isManager });
  const { data: _vehicles = [] } = useAdminVehicles(undefined, { enabled: isManager });
  const { data: rawRoomMatrix = [] } = useRoomMatrix(undefined, { enabled: isManager });
  const { data: adminIncidentsData } = useAdminIncidents(undefined, {
    enabled: !env.USE_MOCK && isManager,
  });
  const { data: technicianIncidentsData } = useTechnicianIncidents(undefined, {
    enabled: !env.USE_MOCK && isTechnician,
  });
  const { data: tenantIncidentsData } = useTenantIncidents(undefined, {
    enabled: !env.USE_MOCK && isTenant,
  });
  const { data: adminContractsData } = useAdminContracts(undefined, {
    enabled: !env.USE_MOCK && isManager,
  });
  const { data: tenantContractsData } = useTenantMyContracts({
    enabled: !env.USE_MOCK && isTenant,
  });

  const tenants: TenantRecord[] = Array.isArray(tenantsData)
    ? tenantsData
    : (tenantsData?.content ?? []);

  const roomMatrix: RoomRecord[] = (rawRoomMatrix as Array<Record<string, unknown>>).map((r) => {
    const rawBeds = Array.isArray(r.beds) ? (r.beds as Array<Record<string, unknown>>) : [];
    const genderPolicy = r.genderPolicy as string | undefined;
    const gender: RoomGender = genderPolicy === "FEMALE" ? "Nữ" : "Nam";
    const total = Number(r.totalBeds ?? r.total ?? rawBeds.length ?? 4);
    const type: RoomType = total >= 8 ? "8 giường" : total >= 6 ? "6 giường" : "4 giường";
    const code = String(r.roomNumber ?? r.code ?? "");
    const bedOverrides: Record<string, { id: string; roomId: string; status: BedStatus }> = {};
    for (const b of rawBeds) {
      const slot = String(b.slotKey ?? b.bedCode ?? "");
      if (slot) {
        bedOverrides[slot] = {
          id: String(b.id ?? ""),
          roomId: String(b.roomId ?? r.id ?? ""),
          status: (b.status as BedStatus) ?? "AVAILABLE",
        };
      }
    }
    return {
      id: String(r.id ?? ""),
      code,
      floor: Number(r.floor ?? 1),
      type,
      gender,
      total,
      basePrice: Number(r.basePrice ?? r.price ?? 0),
      amenities: Array.isArray(r.amenities) ? (r.amenities as RoomRecord["amenities"]) : [],
      bedOverrides,
    };
  });

  const invoices: Invoice[] = [];
  const rawIncidentItems =
    role === "manager"
      ? (adminIncidentsData?.content ?? adminIncidentsData?.items ?? [])
      : role === "technician"
        ? (technicianIncidentsData?.content ?? technicianIncidentsData?.items ?? [])
        : role === "tenant"
          ? (tenantIncidentsData?.content ?? tenantIncidentsData?.items ?? [])
          : [];
  const tickets: Ticket[] = rawIncidentItems.map(toUiTicket);
  const rawContractItems =
    role === "manager"
      ? (adminContractsData?.content ?? adminContractsData?.items ?? [])
      : role === "tenant" && tenantContractsData
        ? Array.isArray(tenantContractsData)
          ? tenantContractsData
          : "id" in tenantContractsData
            ? [tenantContractsData]
            : (tenantContractsData.content ?? tenantContractsData.items ?? [])
        : [];
  const contracts: ContractRecord[] = rawContractItems.map(toUiContract);
  const expenses: FacilityExpense[] = [];
  const vehicleChangeRequests: VehicleChangeRequest[] = [];

  const [activeNav, setActiveNav] = useState("Bảng điều khiển");
  const [quick, setQuick] = useState<QuickKind | null>(null);
  const [onboardSlot, setOnboardSlot] = useState<{ roomId: string; bedId: string } | null>(null);

  useEffect(() => {
    if (profile) {
      const r = roleMap[profile.role] ?? "manager";
      setRole(r);
      setCurrentUser({
        name: profile.tenantProfile?.fullName ?? profile.staffProfile?.fullName ?? profile.email,
        email: profile.email,
        role: r,
        userId: profile.id,
        tenantId: profile.tenantProfile?.id,
        staffId: profile.staffProfile?.id,
        residentStatus: profile.tenantProfile?.residentStatus,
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

    let profileData: Awaited<ReturnType<typeof authApi.getProfile>> | null = null;
    try {
      profileData = await authApi.getProfile();
      queryClient.setQueryData(["profile"], profileData);
    } catch {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    }

    const effectiveRoleKey = profileData?.role ?? res.user.role;
    const r = roleMap[effectiveRoleKey] ?? getRoleFromToken(res.accessToken) ?? "manager";
    setRole(r);
    setCurrentUser({
      name:
        profileData?.tenantProfile?.fullName ??
        profileData?.staffProfile?.fullName ??
        profileData?.email ??
        res.user.email,
      email: profileData?.email ?? res.user.email,
      role: r,
      userId: profileData?.id ?? res.user.id,
      tenantId: profileData?.tenantProfile?.id,
      staffId: profileData?.staffProfile?.id,
      residentStatus: profileData?.tenantProfile?.residentStatus,
    });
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
    if (!tech) throw new Error("Vui lòng chọn kỹ thuật viên");
    if (!env.USE_MOCK) {
      await incidentApi.assignIncident(id, {
        assigneeStaffId: tech,
        technicianId: tech,
        priority: priority ? toApiIncidentPriority(priority) : undefined,
        dueDate: deadline || undefined,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-incidents"] }),
        queryClient.invalidateQueries({ queryKey: ["technician-incidents"] }),
        queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
      ]);
    }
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
    const matchedTenant = currentUser?.tenantId
      ? tenants.find((item) => item.id === currentUser.tenantId)
      : undefined;
    const activeTenantContract =
      contracts.find((c) => c.status !== "Đã thanh lý") ?? contracts[0];
    const tenant: TenantRecord | undefined =
      matchedTenant ??
      (profile?.tenantProfile
        ? {
            id: profile.tenantProfile.id,
            userId: profile.id,
            name: profile.tenantProfile.fullName,
            email: profile.tenantProfile.email || profile.email,
            phone: profile.tenantProfile.phone,
            gender: profile.tenantProfile.gender === "FEMALE" ? "Nữ" : "Nam",
            cccd: profile.tenantProfile.idCardNumber,
            address: profile.tenantProfile.permanentAddress,
            room: activeTenantContract?.room ?? "-",
            bed: activeTenantContract?.bed ?? "-",
            start: activeTenantContract?.startDate ?? "",
            end: activeTenantContract?.endDate ?? "",
            monthlyRent: activeTenantContract?.monthlyRent ?? 0,
            deposit: activeTenantContract?.deposit ?? 0,
            status:
              profile.tenantProfile.residentStatus === "CHECKED_OUT"
                ? "Đã trả phòng"
                : "Đang thuê",
            emergencyContactName: profile.tenantProfile.emergencyContactName,
            emergencyContactPhone: profile.tenantProfile.emergencyContactPhone,
          }
        : undefined);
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
            if (!env.USE_MOCK) {
              const created = await incidentApi.createTenantIncident(toCreateIncidentRequest(t));
              await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["admin-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
              ]);
              return toUiTicket(created);
            }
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
            if (!env.USE_MOCK) {
              if (patch.status === "Đang xử lý") {
                await incidentApi.startIncident(id, { note: patch.resolution });
              } else if (patch.status === "Hoàn thành") {
                await incidentApi.completeIncident(id, {
                  resolutionNote: patch.resolution ?? "Đã hoàn thành xử lý",
                  completionImages: patch.completionPhoto ? [patch.completionPhoto] : undefined,
                  parts: (patch.parts ?? []).map((p) => ({
                    name: p.name,
                    quantity: p.quantity,
                    unitPrice: p.unitCost,
                  })),
                });
              }
              await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["technician-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["admin-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
              ]);
            }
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

          {activeNav === "Phòng & Giường" && (
            <RoomsPage
              rooms={roomMatrix}
              tenants={tenants}
              contracts={contracts}
              onRoomsChange={async (r) => {
                // TODO: Replace with real API call
                console.log("Save rooms", r);
              }}
              onCreateRoom={(r) => {
                // TODO: Replace with real API call
                console.log("Create room", r);
              }}
              onUpdateRoom={(id, r) => {
                // TODO: Replace with real API call
                console.log("Update room", { id, r });
              }}
              onDeleteRoom={(id) => {
                // TODO: Replace with real API call
                console.log("Delete room", id);
              }}
              onDeleteMistakenRoom={(id) => {
                // TODO: Replace with real API call
                console.log("Delete mistaken room", id);
              }}
              onArchiveRoom={(id) => {
                // TODO: Replace with real API call
                console.log("Archive room", id);
              }}
              onRestoreRoom={(id) => {
                // TODO: Replace with real API call
                console.log("Restore room", id);
              }}
              onUpdateBedStatus={(id, s) => {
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
                if (!env.USE_MOCK) {
                  await contractApi.renewContract(id, end);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] }),
                  ]);
                }
              }}
              onCheckoutContract={async (id: string, _status: "AVAILABLE" | "MAINTENANCE") => {
                if (!env.USE_MOCK) {
                  await contractApi.terminateContract(id);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["room-matrix"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenants"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
                  ]);
                }
              }}
              onAddContractDocuments={async (id: string, docs: ContractDocumentRecord[]) => {
                console.log("Add contract documents", { id, docs });
              }}
              onDeleteContractDocument={async (id: string, docId: string) => {
                if (!env.USE_MOCK) {
                  await contractApi.deleteDocument(id, docId);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] }),
                  ]);
                }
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
              managerStaffId={currentUser?.staffId ?? "mgr-1"}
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
          tenants={tenants}
          rooms={roomMatrix}
          managerStaffId={currentUser?.staffId ?? "mgr-1"}
        />
      )}

      {toastNode}
    </div>
  );
}
