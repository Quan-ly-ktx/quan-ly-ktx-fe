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
  toCreateIncidentRequest,
  toUiTicket,
} from "./utils/incidentMapper.ts";
import {
  useAdminInvoices,
  useTenantInvoices,
} from "./services/api/invoiceService.ts";
import { invoiceApi } from "./services/api/invoiceApi.ts";
import { toUiInvoice } from "./utils/invoiceMapper.ts";
import { useAdminExpenses } from "./services/api/financialService.ts";
import { financialApi } from "./services/api/financialApi.ts";
import {
  toCreateExpenseRequest,
  toUiFacilityExpense,
} from "./utils/expenseMapper.ts";
import { useTenantRoomCard } from "./services/api/tenantPortalService.ts";
import { env } from "./config/env.ts";

const roleMap: Record<string, Role> = {
  MANAGER: "manager",
  TECHNICIAN: "technician",
  TENANT: "tenant",
};

const toDeadlineInstant = (deadline?: string): string | undefined => {
  if (!deadline?.trim()) return undefined;
  const ddmmyyyy = deadline.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    return new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59).toISOString();
  }
  const yyyymmdd = deadline.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (yyyymmdd) {
    const [, year, month, day] = yyyymmdd;
    return new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59).toISOString();
  }
  const parsed = new Date(deadline);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

export default function App() {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<Role | null>(() => {
    const token = getAccessToken();
    if (!token || isTokenExpired(token)) return null;
    return getRoleFromToken(token);
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const accessToken = getAccessToken();
  const hasValidToken = !!accessToken && !isTokenExpired(accessToken);
  const { data: profile } = useProfile(hasValidToken);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (message: string) => setToast(message);
  const closeToast = () => setToast(null);

  const isManager = hasValidToken && role === "manager";
  const isTechnician = hasValidToken && role === "technician";
  const isTenant = hasValidToken && role === "tenant";
  const { data: tenantsData } = useTenants(undefined, { enabled: isManager });
  const { data: _vehicles = [] } = useAdminVehicles(undefined, { enabled: isManager });
  const { data: roomMatrix = [] } = useRoomMatrix(undefined, { enabled: isManager });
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
  const { data: adminInvoicesData } = useAdminInvoices(undefined, {
    enabled: !env.USE_MOCK && isManager,
  });
  const { data: tenantInvoicesData } = useTenantInvoices(undefined, {
    enabled: !env.USE_MOCK && isTenant,
  });
  const { data: adminExpensesData } = useAdminExpenses(undefined, {
    enabled: !env.USE_MOCK && isManager,
  });
  const { data: tenantRoomCard } = useTenantRoomCard({
    enabled: !env.USE_MOCK && isTenant,
  });

  const tenants: TenantRecord[] = Array.isArray(tenantsData) ? tenantsData : [];

  const rawInvoiceItems =
    role === "manager"
      ? (adminInvoicesData?.content ?? adminInvoicesData?.items ?? [])
      : role === "tenant"
        ? (tenantInvoicesData ?? [])
        : [];
  const invoices: Invoice[] = rawInvoiceItems.map(toUiInvoice);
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
  const rawExpenseItems =
    role === "manager"
      ? (adminExpensesData?.content ?? adminExpensesData?.items ?? [])
      : [];
  const expenses: FacilityExpense[] = rawExpenseItems.map(toUiFacilityExpense);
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
    _priority?: Priority,
    deadline?: string,
  ) => {
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket || ticket.status === "Hoàn thành")
      throw new Error("Phiếu không còn có thể phân công");
    if (!tech) throw new Error("Vui lòng chọn kỹ thuật viên");
    if (!env.USE_MOCK) {
      const deadlineAt = toDeadlineInstant(deadline);
      if (ticket.status === "Chưa phân công" || ticket.status === "Mới giao") {
        await incidentApi.assignIncident(id, {
          assigneeStaffId: tech,
        });
        if (deadlineAt) {
          await incidentApi.updateAdminTicket(id, { deadlineAt });
        }
      } else {
        await incidentApi.updateAdminTicket(id, {
          assigneeStaffId: tech,
          ...(deadlineAt ? { deadlineAt } : {}),
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-incidents"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-incident", id] }),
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
          roomCard={tenantRoomCard}
          onSubmitInvoiceProof={async (id, _tenantId, proof) => {
            if (!env.USE_MOCK) {
              if (!proof.file) {
                throw new Error("Thiếu tệp ảnh minh chứng thanh toán");
              }
              await invoiceApi.submitTenantInvoiceProof(id, proof.file);
              await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] }),
                queryClient.invalidateQueries({ queryKey: ["admin-invoices"] }),
                queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] }),
                queryClient.invalidateQueries({ queryKey: ["tenant-room-card"] }),
              ]);
            }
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
          onUpdateTenantProfile={async (id, prof) => {
            if (!env.USE_MOCK) {
              const updatedProfile = await authApi.updateProfile({
                phone: prof.phone,
                permanentAddress: prof.address,
                emergencyContactName: prof.emergencyContactName,
                emergencyContactPhone: prof.emergencyContactPhone,
              });
              queryClient.setQueryData(["profile"], updatedProfile);
              await queryClient.invalidateQueries({ queryKey: ["profile"] });
            }
            return { ...tenant, ...prof, id } as TenantRecord;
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
                const safeCompletionImage =
                  patch.completionPhoto && !patch.completionPhoto.startsWith("data:")
                    ? patch.completionPhoto
                    : undefined;
                await incidentApi.completeIncident(id, {
                  resolutionNote: patch.resolution ?? "Đã hoàn thành xử lý",
                  resolutionImage: patch.resolutionImageFile,
                  completionImages: safeCompletionImage ? [safeCompletionImage] : undefined,
                  parts: (patch.parts ?? []).map((p) => ({
                    name: p.name,
                    quantity: p.quantity,
                    unitPrice: p.unitCost,
                  })),
                });
              }
              await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["technician-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["technician-incident", id] }),
                queryClient.invalidateQueries({ queryKey: ["admin-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["admin-incident", id] }),
                queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] }),
                queryClient.invalidateQueries({ queryKey: ["tenant-incident", id] }),
                queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
              ]);
            }
          }}
          showToast={showToast}
          tickets={tickets}
          staffId={currentUser?.staffId}
          initialProfile={{
            name: profile?.staffProfile?.fullName || currentUser?.name || "Kỹ thuật viên",
            phone: profile?.staffProfile?.phone || "",
            email: profile?.email || currentUser?.email || "",
          }}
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
        tickets={tickets}
        tenants={tenants}
        rooms={roomMatrix}
        userName={currentUser?.name}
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
                if (!env.USE_MOCK) {
                  await contractApi.renewContract(id, end);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-contract"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] }),
                  ]);
                }
              }}
              onCheckoutContract={async (id: string, bedStatus: "AVAILABLE" | "MAINTENANCE") => {
                if (!env.USE_MOCK) {
                  await contractApi.terminateContract(id, bedStatus);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-contract"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["room-matrix"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenants"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
                  ]);
                }
              }}
              onUploadContractFiles={async (id, category, files, renewalId) => {
                if (!env.USE_MOCK) {
                  await contractApi.uploadDocuments(id, category, files, renewalId);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-contracts"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-contract"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] }),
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
                    queryClient.invalidateQueries({ queryKey: ["admin-contract"] }),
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
              managerName={currentUser?.name}
              onIssueInvoices={async (period: string) => {
                if (!env.USE_MOCK) {
                  const res = await invoiceApi.issueMonthlyBatch(period);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                  ]);
                  return res.issuedInvoices.map(toUiInvoice);
                }
                return [];
              }}
              onConfirmPayment={async (id: string) => {
                if (!env.USE_MOCK) {
                  const updated = await invoiceApi.confirmCashPayment(id);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                  ]);
                  return toUiInvoice(updated);
                }
                const fallback = invoices.find((item) => item.id === id);
                if (!fallback) throw new Error("Không tìm thấy hóa đơn");
                return fallback;
              }}
              onRejectInvoiceProof={async (id: string) => {
                if (!env.USE_MOCK) {
                  await invoiceApi.rejectInvoiceProof(id);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] }),
                  ]);
                }
              }}
              onConfirmInvoiceProof={async (id: string) => {
                if (!env.USE_MOCK) {
                  await invoiceApi.confirmTransferPayment(id);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] }),
                    queryClient.invalidateQueries({ queryKey: ["admin-invoice"] }),
                    queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                  ]);
                }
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
                if (!env.USE_MOCK) {
                  const created = await financialApi.createExpense(toCreateExpenseRequest(e));
                  if (e.receiptFile) {
                    await financialApi.uploadExpenseReceipt(created.id, e.receiptFile);
                  }
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-expenses"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] }),
                  ]);
                }
              }}
              onUpdateExpense={async (id: string, e: FacilityExpense) => {
                if (!env.USE_MOCK) {
                  await financialApi.updateExpense(id, toCreateExpenseRequest(e));
                  if (e.receiptFile) {
                    await financialApi.uploadExpenseReceipt(id, e.receiptFile);
                  } else if (e.removeReceipt) {
                    await financialApi.deleteExpenseReceipt(id);
                  }
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-expenses"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] }),
                  ]);
                }
              }}
              onDeleteExpense={async (id: string) => {
                if (!env.USE_MOCK) {
                  await financialApi.deleteExpense(id);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-expenses"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                    queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] }),
                  ]);
                }
              }}
              onDeleteExpenseReceipt={async (id: string) => {
                if (!env.USE_MOCK) {
                  await financialApi.deleteExpenseReceipt(id);
                  await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ["admin-expenses"] }),
                    queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] }),
                  ]);
                }
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "Sự cố & kỷ luật" && (
            <IncidentsPage
              tickets={tickets}
              tenants={tenants}
              onAssign={handleAssignTicket}
              managerStaffId={
                currentUser?.staffId ??
                profile?.staffProfile?.id ??
                (env.USE_MOCK ? "mgr-1" : "")
              }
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
          managerStaffId={
            currentUser?.staffId ??
            profile?.staffProfile?.id ??
            (env.USE_MOCK ? "mgr-1" : "")
          }
        />
      )}

      {toastNode}
    </div>
  );
}
