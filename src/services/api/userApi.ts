import { apiClient } from "./client.ts";
import type { TechnicianResponse, PageResponse } from "../types/technician.ts";
import type { TenantRecord, TenantVehicle, VehicleChangeRequest } from "../types/tenant.ts";

export const userApi = {
  getTechnicians: (params?: { active?: boolean; search?: string; page?: number; size?: number }): Promise<PageResponse<TechnicianResponse>> => {
    return apiClient
      .get<PageResponse<TechnicianResponse>>("/users/technicians", { params })
      .then((res) => res.data);
  },

  getTechnician: (id: string): Promise<TechnicianResponse> => {
    return apiClient.get<TechnicianResponse>(`/users/technicians/${id}`).then((res) => res.data);
  },

  createTechnician: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<TechnicianResponse> => {
    return apiClient.post<TechnicianResponse>("/users/technicians", data).then((res) => res.data);
  },

  updateTechnician: (id: string, data: {
    fullName?: string;
    email?: string;
    phone?: string;
  }): Promise<TechnicianResponse> => {
    return apiClient.put<TechnicianResponse>(`/users/technicians/${id}`, data).then((res) => res.data);
  },

  toggleTechnicianStatus: (id: string, active: boolean): Promise<TechnicianResponse> => {
    return apiClient
      .patch<TechnicianResponse>(`/users/technicians/${id}/status`, { active })
      .then((res) => res.data);
  },

  resetTechnicianPassword: (id: string): Promise<{ temporaryPassword: string }> => {
    return apiClient
      .post<{ temporaryPassword: string }>(`/users/technicians/${id}/reset-password`)
      .then((res) => res.data);
  },

  getTenants: (params?: { search?: string; roomId?: string; status?: string; page?: number; size?: number }): Promise<{
    content: TenantRecord[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
  }> => {
    return apiClient
      .get<TenantRecord[]>("/admin/tenants", { params })
      .then((res) => res.data);
  },

  getTenant: (id: string): Promise<TenantRecord> => {
    return apiClient.get<TenantRecord>(`/admin/tenants/${id}`).then((res) => res.data);
  },

  updateTenant: (id: string, data: Partial<TenantRecord>): Promise<TenantRecord> => {
    return apiClient.put<TenantRecord>(`/admin/tenants/${id}`, data).then((res) => res.data);
  },

  resetTenantPassword: (id: string): Promise<{ temporaryPassword: string }> => {
    return apiClient
      .post<{ temporaryPassword: string }>(`/admin/tenants/${id}/reset-password`)
      .then((res) => res.data);
  },
};