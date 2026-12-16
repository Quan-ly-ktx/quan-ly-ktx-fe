import { apiClient, unwrapList, unwrapSingle } from "./client.ts";
import type { TechnicianResponse } from "../../types/technician.ts";
import type { TenantRecord } from "../../types/tenant.ts";

function mapTechnician(raw: Record<string, unknown>): TechnicianResponse {
  const userStatus = (raw.userStatus as TechnicianResponse["userStatus"]) ?? null;
  const active =
    typeof raw.active === "boolean"
      ? raw.active
      : userStatus
        ? userStatus === "ACTIVE"
        : true;
  return {
    id: String(raw.id ?? ""),
    userId: raw.userId != null ? String(raw.userId) : null,
    username: raw.username != null ? String(raw.username) : null,
    email: raw.email != null ? String(raw.email) : null,
    phone: String(raw.phone ?? ""),
    fullName: String(raw.fullName ?? raw.name ?? ""),
    active,
    userStatus,
    createdAt: raw.createdAt != null ? String(raw.createdAt) : undefined,
    updatedAt: raw.updatedAt != null ? String(raw.updatedAt) : undefined,
  };
}

function mapTenantGender(val: unknown): "Nam" | "Nữ" {
  const s = String(val ?? "").toUpperCase();
  if (s === "FEMALE" || s === "NỮ" || s === "NU") return "Nữ";
  return "Nam";
}

function mapResidentStatus(val: unknown): TenantRecord["status"] {
  const s = String(val ?? "").toUpperCase();
  if (s === "CHECKED_OUT" || s === "INACTIVE" || s === "ĐÃ TRẢ PHÒNG") return "Đã trả phòng";
  if (s === "EXPIRING_SOON" || s === "SẮP HẾT HĐ") return "Sắp hết HĐ";
  return "Đang thuê";
}

function mapTenant(raw: Record<string, unknown>): TenantRecord {
  return {
    id: String(raw.id ?? ""),
    userId: String(raw.userId ?? ""),
    name: String(raw.name ?? raw.fullName ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    gender: mapTenantGender(raw.gender),
    cccd: String(raw.cccd ?? raw.idCardNumber ?? ""),
    address: String(raw.address ?? raw.permanentAddress ?? ""),
    room: String(raw.room ?? raw.roomNumber ?? ""),
    bed: String(raw.bed ?? raw.bedCode ?? ""),
    start: String(raw.start ?? raw.contractStartDate ?? ""),
    end: String(raw.end ?? raw.contractEndDate ?? ""),
    monthlyRent: Number(raw.monthlyRent ?? 0),
    deposit: Number(raw.deposit ?? raw.depositAmount ?? 0),
    status: mapResidentStatus(raw.status ?? raw.residentStatus),
    emergencyContactName:
      raw.emergencyContactName != null ? String(raw.emergencyContactName) : undefined,
    emergencyContactPhone:
      raw.emergencyContactPhone != null ? String(raw.emergencyContactPhone) : undefined,
  };
}

export const userApi = {
  getTechnicians: (params?: {
    active?: boolean;
    search?: string;
    page?: number;
    size?: number;
  }): Promise<TechnicianResponse[]> => {
    return apiClient
      .get("/users/technicians", { params })
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapTechnician));
  },

  getTechnician: (id: string): Promise<TechnicianResponse> => {
    return apiClient
      .get(`/users/technicians/${id}`)
      .then((res) => mapTechnician(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  createTechnician: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<TechnicianResponse> => {
    return apiClient
      .post("/users/technicians", data)
      .then((res) => mapTechnician(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  updateTechnician: (
    id: string,
    data: {
      fullName?: string;
      email?: string;
      phone?: string;
    },
  ): Promise<TechnicianResponse> => {
    return apiClient
      .put(`/users/technicians/${id}`, data)
      .then((res) => mapTechnician(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  toggleTechnicianStatus: (id: string, active: boolean): Promise<TechnicianResponse> => {
    return apiClient
      .patch(`/users/technicians/${id}/status`, { active })
      .then((res) => mapTechnician(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  resetTechnicianPassword: (id: string): Promise<{ temporaryPassword: string }> => {
    return apiClient
      .post(`/users/technicians/${id}/reset-password`)
      .then((res) => unwrapSingle<{ temporaryPassword: string }>(res.data));
  },

  getTenants: (params?: {
    search?: string;
    roomId?: string;
    status?: string;
    page?: number;
    size?: number;
  }): Promise<TenantRecord[]> => {
    return apiClient
      .get("/admin/tenants", { params })
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapTenant));
  },

  getTenant: (id: string): Promise<TenantRecord> => {
    return apiClient
      .get(`/admin/tenants/${id}`)
      .then((res) => mapTenant(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  updateTenant: (id: string, data: Partial<TenantRecord>): Promise<TenantRecord> => {
    return apiClient
      .put(`/admin/tenants/${id}`, data)
      .then((res) => mapTenant(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  resetTenantPassword: (id: string): Promise<{ temporaryPassword: string }> => {
    return apiClient
      .post(`/admin/tenants/${id}/reset-password`)
      .then((res) => unwrapSingle<{ temporaryPassword: string }>(res.data));
  },
};
