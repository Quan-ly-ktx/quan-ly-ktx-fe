import { apiClient, unwrapList, unwrapSingle } from "./client.ts";
import type {
  TenantVehicle,
  VehicleChangeRequest,
  VehicleChangeRequestStatus,
  VehicleStatus as FrontendVehicleStatus,
} from "../../types/tenant.ts";

type VehicleStatus = "PENDING" | "ACTIVE" | "REJECTED" | "REVOKED" | "CANCELLED" | "REPLACED";

function mapVehicleType(val: unknown): TenantVehicle["type"] {
  const s = String(val ?? "").trim();
  switch (s.toUpperCase()) {
    case "SCOOTER":
      return "Xe tay ga";
    case "MANUAL_MOTORCYCLE":
    case "MOTORCYCLE":
    case "MOTORBIKE":
      return "Xe số";
    case "ELECTRIC_BIKE":
    case "ELECTRIC_MOTORBIKE":
      return "Xe máy điện";
    case "CLUTCH_BIKE":
      return "Xe côn tay";
    case "BICYCLE":
    case "BIKE":
      return "Xe đạp";
    case "ELECTRIC_BICYCLE":
      return "Xe đạp điện";
    default:
      return (s || "Xe máy") as TenantVehicle["type"];
  }
}

function toApiVehicleType(val: unknown): string {
  const s = String(val ?? "").trim();
  switch (s.toUpperCase()) {
    case "SCOOTER":
    case "XE TAY GA":
      return "SCOOTER";
    case "MANUAL_MOTORCYCLE":
    case "MOTORCYCLE":
    case "MOTORBIKE":
    case "XE SỐ":
    case "XE SO":
    case "XE CÔN TAY":
    case "XE MÁY":
      return "MANUAL_MOTORCYCLE";
    case "ELECTRIC_MOTORBIKE":
    case "ELECTRIC_BIKE":
    case "XE MÁY ĐIỆN":
      return "ELECTRIC_MOTORBIKE";
    case "ELECTRIC_BICYCLE":
    case "XE ĐẠP ĐIỆN":
      return "ELECTRIC_BICYCLE";
    case "BICYCLE":
    case "BIKE":
    case "XE ĐẠP":
      return "BICYCLE";
    default:
      return s || "SCOOTER";
  }
}

function mapVehicleStatus(val: unknown): FrontendVehicleStatus {
  const s = String(val ?? "").toUpperCase();
  switch (s) {
    case "ISSUED":
    case "ACTIVE":
      return "ISSUED";
    case "REJECTED":
      return "REJECTED";
    case "REVOKED":
      return "REVOKED";
    case "REPLACED":
      return "REPLACED";
    case "CANCELLED":
      return "CANCELLED";
    case "PENDING":
    case "PENDING_CARD":
    default:
      return "PENDING_CARD";
  }
}

function mapCardStatus(status: FrontendVehicleStatus): TenantVehicle["cardStatus"] {
  switch (status) {
    case "ISSUED":
      return "Đã cấp thẻ";
    case "REJECTED":
      return "Bị từ chối";
    case "REVOKED":
      return "Đã thu hồi";
    case "REPLACED":
      return "Đã thay thế";
    case "CANCELLED":
      return "Đã hủy";
    case "PENDING_CARD":
    default:
      return "Chưa cấp thẻ";
  }
}

function mapVehicle(raw: Record<string, unknown>): TenantVehicle {
  const vehicleStatus = mapVehicleStatus(raw.vehicleStatus ?? raw.status);
  const frontAvailable = Boolean(raw.registrationFrontAvailable || raw.registrationFront);
  const backAvailable = Boolean(raw.registrationBackAvailable || raw.registrationBack);
  return {
    id: String(raw.id ?? ""),
    tenantId: String(raw.tenantId ?? ""),
    plate: String(raw.plate ?? raw.licensePlate ?? ""),
    type: mapVehicleType(raw.type ?? raw.vehicleType),
    brand: String(raw.brand ?? ""),
    color: String(raw.color ?? ""),
    cardStatus: (raw.cardStatus as TenantVehicle["cardStatus"]) ?? mapCardStatus(vehicleStatus),
    registration:
      (raw.registration as TenantVehicle["registration"]) ??
      (frontAvailable && backAvailable ? "Đủ 2 mặt" : "Chưa có"),
    vehicleStatus,
    cardCode: raw.cardCode != null ? String(raw.cardCode) : undefined,
    registrationFront: raw.registrationFront != null ? String(raw.registrationFront) : undefined,
    registrationBack: raw.registrationBack != null ? String(raw.registrationBack) : undefined,
    registrationFrontAvailable: frontAvailable,
    registrationBackAvailable: backAvailable,
    registeredAt:
      raw.registeredAt != null
        ? String(raw.registeredAt)
        : raw.createdAt != null
          ? String(raw.createdAt)
          : undefined,
    rejectionReason: raw.rejectionReason != null ? String(raw.rejectionReason) : undefined,
    rejectedAt: raw.rejectedAt != null ? String(raw.rejectedAt) : undefined,
    rejectedBy:
      raw.rejectedBy != null
        ? String(raw.rejectedBy)
        : raw.rejectedByStaffId != null
          ? String(raw.rejectedByStaffId)
          : undefined,
    replacedByVehicleId:
      raw.replacedByVehicleId != null ? String(raw.replacedByVehicleId) : undefined,
    replacedVehicleId:
      raw.replacedVehicleId != null ? String(raw.replacedVehicleId) : undefined,
    revokedAt: raw.revokedAt != null ? String(raw.revokedAt) : undefined,
    cancelledAt: raw.cancelledAt != null ? String(raw.cancelledAt) : undefined,
  };
}

function mapVehicleChangeRequest(raw: Record<string, unknown>): VehicleChangeRequest {
  const existingNew = raw.newVehicle as VehicleChangeRequest["newVehicle"] | undefined;
  return {
    id: String(raw.id ?? ""),
    tenantId: String(raw.tenantId ?? ""),
    currentVehicleId: String(raw.currentVehicleId ?? ""),
    newVehicle: existingNew ?? {
      plate: String(raw.proposedLicensePlate ?? ""),
      type: mapVehicleType(raw.proposedVehicleType),
      brand: String(raw.proposedBrand ?? ""),
      color: String(raw.proposedColor ?? ""),
      registrationFrontAvailable: Boolean(raw.proposedFrontEvidenceAvailable),
      registrationBackAvailable: Boolean(raw.proposedBackEvidenceAvailable),
    },
    createdAt: String(raw.createdAt ?? ""),
    status: (String(raw.status ?? "PENDING").toUpperCase() as VehicleChangeRequestStatus),
    rejectionReason: raw.rejectionReason != null ? String(raw.rejectionReason) : undefined,
    processedBy:
      raw.processedBy != null
        ? String(raw.processedBy)
        : raw.processedByStaffId != null
          ? String(raw.processedByStaffId)
          : undefined,
    processedAt: raw.processedAt != null ? String(raw.processedAt) : undefined,
    createdVehicleId:
      raw.createdVehicleId != null
        ? String(raw.createdVehicleId)
        : raw.newVehicleId != null
          ? String(raw.newVehicleId)
          : undefined,
  };
}

export const vehicleApi = {
  // Tenant vehicle (my vehicle)
  getMyVehicle: (): Promise<TenantVehicle> => {
    return apiClient
      .get("/tenant/vehicles/me")
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  getVehicles: (): Promise<TenantVehicle[]> => {
    return apiClient
      .get("/tenant/vehicles")
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapVehicle));
  },

  registerVehicle: (
    data:
      | FormData
      | {
          tenantId?: string;
          vehicleType: string;
          licensePlate?: string;
          brand: string;
          color: string;
          frontImage?: File | string;
          backImage?: File | string;
          registrationFront?: File | string;
          registrationBack?: File | string;
        },
  ): Promise<TenantVehicle> => {
    const formData = new FormData();
    if (data instanceof FormData) {
      data.forEach((value, key) => {
        if (key === "vehicleType") {
          formData.append(key, toApiVehicleType(value));
        } else {
          formData.append(key, value);
        }
      });
    } else {
      formData.append("vehicleType", toApiVehicleType(data.vehicleType));
      if (data.licensePlate) formData.append("licensePlate", data.licensePlate);
      formData.append("brand", data.brand);
      formData.append("color", data.color);
      const front = data.frontImage ?? data.registrationFront;
      const back = data.backImage ?? data.registrationBack;
      if (front) formData.append("frontImage", front);
      if (back) formData.append("backImage", back);
    }

    return apiClient
      .post("/tenant/vehicles", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  // Tenant vehicle change request
  getVehicleChangeRequests: (): Promise<VehicleChangeRequest[]> => {
    return apiClient
      .get("/tenant/vehicle-change-requests")
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapVehicleChangeRequest));
  },

  createVehicleChangeRequest: (
    data:
      | FormData
      | {
          currentVehicleId: string;
          proposedVehicleType: string;
          proposedLicensePlate?: string;
          proposedBrand: string;
          proposedColor: string;
          frontImage?: File | string;
          backImage?: File | string;
        },
  ): Promise<VehicleChangeRequest> => {
    const formData = new FormData();
    if (data instanceof FormData) {
      data.forEach((value, key) => {
        if (key === "proposedVehicleType") {
          formData.append(key, toApiVehicleType(value));
        } else {
          formData.append(key, value);
        }
      });
    } else {
      formData.append("currentVehicleId", data.currentVehicleId);
      formData.append("proposedVehicleType", toApiVehicleType(data.proposedVehicleType));
      if (data.proposedLicensePlate) formData.append("proposedLicensePlate", data.proposedLicensePlate);
      formData.append("proposedBrand", data.proposedBrand);
      formData.append("proposedColor", data.proposedColor);
      if (data.frontImage) formData.append("frontImage", data.frontImage);
      if (data.backImage) formData.append("backImage", data.backImage);
    }

    return apiClient
      .post("/tenant/vehicle-change-requests", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => mapVehicleChangeRequest(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  getVehicleChangeRequest: (id: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .get(`/tenant/vehicle-change-requests/${id}`)
      .then((res) => mapVehicleChangeRequest(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  getTenantVehicleEvidence: (vehicleId: string, side: "front" | "back"): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/tenant/vehicles/${encodeURIComponent(vehicleId)}/evidence/${side}`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  getTenantChangeRequestEvidence: (requestId: string, side: "front" | "back"): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/tenant/vehicle-change-requests/${encodeURIComponent(requestId)}/evidence/${side}`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  // Admin vehicles
  getAdminVehicles: (params?: { search?: string; status?: VehicleStatus }): Promise<TenantVehicle[]> => {
    return apiClient
      .get("/admin/vehicles", { params })
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapVehicle));
  },

  getAdminVehicle: (id: string): Promise<TenantVehicle> => {
    return apiClient
      .get(`/admin/vehicles/${id}`)
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  createAdminVehicle: (
    tenantId: string,
    vehicleType: string,
    brand: string,
    color: string,
    options?: { licensePlate?: string; frontImage?: File; backImage?: File },
  ): Promise<TenantVehicle> => {
    const formData = new FormData();
    formData.append("tenantId", tenantId);
    formData.append("vehicleType", toApiVehicleType(vehicleType));
    formData.append("brand", brand);
    formData.append("color", color);
    if (options?.licensePlate) formData.append("licensePlate", options.licensePlate);
    if (options?.frontImage) formData.append("frontImage", options.frontImage);
    if (options?.backImage) formData.append("backImage", options.backImage);
    return apiClient
      .post("/admin/vehicles", formData)
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  getAdminVehicleEvidence: (vehicleId: string, side: "front" | "back"): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/admin/vehicles/${encodeURIComponent(vehicleId)}/evidence/${side}`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  issueVehicleCard: (id: string, cardCode: string): Promise<TenantVehicle> => {
    return apiClient
      .patch(`/admin/vehicles/${id}/issue-card`, { cardCode })
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  rejectVehicle: (id: string, reason: string): Promise<TenantVehicle> => {
    return apiClient
      .patch(`/admin/vehicles/${id}/reject`, { reason })
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  revokeVehicleCard: (id: string): Promise<TenantVehicle> => {
    return apiClient
      .patch(`/admin/vehicles/${id}/revoke-card`)
      .then((res) => mapVehicle(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  deleteVehicle: (id: string): Promise<void> => {
    return apiClient.delete(`/admin/vehicles/${id}`).then(() => {});
  },

  // Admin vehicle change requests
  getAdminVehicleChangeRequests: (params?: { search?: string; status?: string }): Promise<VehicleChangeRequest[]> => {
    return apiClient
      .get("/admin/vehicle-change-requests", { params })
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapVehicleChangeRequest));
  },

  getAdminVehicleChangeRequest: (id: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .get(`/admin/vehicle-change-requests/${id}`)
      .then((res) => mapVehicleChangeRequest(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  approveVehicleChangeRequest: (id: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .patch(`/admin/vehicle-change-requests/${id}/approve`)
      .then((res) => mapVehicleChangeRequest(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  rejectVehicleChangeRequest: (id: string, reason: string): Promise<VehicleChangeRequest> => {
    return apiClient
      .patch(`/admin/vehicle-change-requests/${id}/reject`, { reason })
      .then((res) => mapVehicleChangeRequest(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  getAdminChangeRequestEvidence: (requestId: string, side: "front" | "back"): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/admin/vehicle-change-requests/${encodeURIComponent(requestId)}/evidence/${side}`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },
};
