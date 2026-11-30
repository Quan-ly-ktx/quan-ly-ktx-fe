import { apiClient } from "./client.ts";
import type { TenantVehicle, VehicleChangeRequest } from "../types/tenant.ts";

type VehicleStatus = "PENDING" | "ACTIVE" | "REJECTED" | "REVOKED" | "CANCELLED" | "REPLACED";

export const vehicleApi = {
  // Tenant vehicle (my vehicle)
  getMyVehicle: (): Promise<TenantVehicle> => {
    return apiClient.get<TenantVehicle>("/tenant/vehicles/me").then((res) => res.data);
  },

  getVehicles: (): Promise<TenantVehicle[]> => {
    return apiClient.get<TenantVehicle[]>("/tenant/vehicles").then((res) => res.data);
  },

  registerVehicle: (data: {
    tenantId: string;
    vehicleType: string;
    licensePlate?: string;
    brand: string;
    color: string;
    registrationFront?: string;
    registrationBack?: string;
  }): Promise<TenantVehicle> => {
    const formData = new FormData();
    formData.append("tenantId", data.tenantId);
    formData.append("vehicleType", data.vehicleType);
    if (data.licensePlate) formData.append("licensePlate", data.licensePlate);
    formData.append("brand", data.brand);
    formData.append("color", data.color);
    if (data.registrationFront) formData.append("registrationFront", data.registrationFront);
    if (data.registrationBack) formData.append("registrationBack", data.registrationBack);

    return apiClient
      .post<TenantVehicle>("/tenant/vehicles", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  // Tenant vehicle change request
  getVehicleChangeRequests: (): Promise<VehicleChangeRequest[]> => {
    return apiClient.get<VehicleChangeRequest[]>("/tenant/vehicle-change-requests").then((res) => res.data);
  },

  createVehicleChangeRequest: (data: {
    currentVehicleId: string;
    proposedVehicleType: string;
    proposedLicensePlate?: string;
    proposedBrand: string;
    proposedColor: string;
    frontImage?: string;
    backImage?: string;
  }): Promise<VehicleChangeRequest> => {
    const formData = new FormData();
    formData.append("currentVehicleId", data.currentVehicleId);
    formData.append("proposedVehicleType", data.proposedVehicleType);
    if (data.proposedLicensePlate) formData.append("proposedLicensePlate", data.proposedLicensePlate);
    formData.append("proposedBrand", data.proposedBrand);
    formData.append("proposedColor", data.proposedColor);
    if (data.frontImage) formData.append("frontImage", data.frontImage);
    if (data.backImage) formData.append("backImage", data.backImage);

    return apiClient
      .post<VehicleChangeRequest>("/tenant/vehicle-change-requests", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  getVehicleChangeRequest: (id: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .get<VehicleChangeRequest>(`/tenant/vehicle-change-requests/${id}`)
      .then((res) => res.data);
  },

  // Admin vehicles
  getAdminVehicles: (params?: { search?: string; status?: VehicleStatus }): Promise<{
    content: TenantVehicle[];
    totalElements: number;
    totalPages: number;
  }> => {
    return apiClient
      .get<TenantVehicle[]>("/admin/vehicles", { params })
      .then((res) => res.data);
  },

  getAdminVehicle: (id: string): Promise<TenantVehicle> => {
    return apiClient.get<TenantVehicle>(`/admin/vehicles/${id}`).then((res) => res.data);
  },

  createAdminVehicle: (tenantId: string, vehicleType: string, brand: string, color: string): Promise<TenantVehicle> => {
    return apiClient
      .post<TenantVehicle>("/admin/vehicles", { tenantId, vehicleType, brand, color })
      .then((res) => res.data);
  },

  issueVehicleCard: (id: string, cardCode: string): Promise<TenantVehicle> => {
    return apiClient
      .patch<TenantVehicle>(`/admin/vehicles/${id}/issue-card`, { cardCode })
      .then((res) => res.data);
  },

  rejectVehicle: (id: string, reason: string): Promise<TenantVehicle> => {
    return apiClient
      .patch<TenantVehicle>(`/admin/vehicles/${id}/reject`, { reason })
      .then((res) => res.data);
  },

  revokeVehicleCard: (id: string): Promise<TenantVehicle> => {
    return apiClient.patch<TenantVehicle>(`/admin/vehicles/${id}/revoke-card`).then((res) => res.data);
  },

  deleteVehicle: (id: string): Promise<void> => {
    return apiClient.delete(`/admin/vehicles/${id}`).then(() => {});
  },

  // Admin vehicle change requests
  getAdminVehicleChangeRequests: (params?: { search?: string; status?: string }): Promise<{
    content: VehicleChangeRequest[];
    totalElements: number;
    totalPages: number;
  }> => {
    return apiClient
      .get<VehicleChangeRequest[]>("/admin/vehicle-change-requests", { params })
      .then((res) => res.data);
  },

  getAdminVehicleChangeRequest: (id: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .get<VehicleChangeRequest>(`/admin/vehicle-change-requests/${id}`)
      .then((res) => res.data);
  },

  approveVehicleChangeRequest: (id: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .patch<VehicleChangeRequest>(`/admin/vehicle-change-requests/${id}/approve`)
      .then((res) => res.data);
  },

  rejectVehicleChangeRequest: (id: string, reason: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .patch<VehicleChangeRequest>(`/admin/vehicle-change-requests/${id}/reject`, { reason })
      .then((res) => res.data);
  },
};