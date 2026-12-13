import axios from "axios";
import { apiClient } from "./client.ts";
import type {
  CreateViolationRequest,
  GetAdminViolationsParams,
  GetTenantViolationsParams,
  PaginatedResponse,
  UpdateViolationRequest,
  ViolationRecord,
} from "../../types/violation.ts";

export const violationApi = {
  getAdminViolations: (
    params?: GetAdminViolationsParams,
  ): Promise<PaginatedResponse<ViolationRecord>> => {
    return apiClient
      .get<PaginatedResponse<ViolationRecord>>("/admin/violations", { params })
      .then((res) => res.data);
  },

  getAdminViolationById: (id: string): Promise<ViolationRecord> => {
    return apiClient
      .get<ViolationRecord>(`/admin/violations/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  createViolation: (payload: CreateViolationRequest): Promise<ViolationRecord> => {
    const { fineAmount, ...rest } = payload;
    const body: CreateViolationRequest =
      payload.level === "FINE" ? { ...rest, fineAmount } : rest;
    return apiClient
      .post<ViolationRecord>("/admin/violations", body)
      .then((res) => res.data);
  },

  updateViolation: (
    id: string,
    payload: UpdateViolationRequest,
  ): Promise<ViolationRecord> => {
    const { fineAmount, ...rest } = payload;
    const body: UpdateViolationRequest =
      payload.level === "FINE" ? { ...rest, fineAmount } : rest;
    return apiClient
      .put<ViolationRecord>(`/admin/violations/${encodeURIComponent(id)}`, body)
      .then((res) => res.data);
  },

  deleteViolation: (id: string): Promise<void> => {
    return apiClient
      .delete(`/admin/violations/${encodeURIComponent(id)}`)
      .then(() => undefined);
  },

  getTenantViolations: (
    params?: GetTenantViolationsParams,
  ): Promise<PaginatedResponse<ViolationRecord>> => {
    return apiClient
      .get<PaginatedResponse<ViolationRecord>>("/tenant/violations", { params })
      .then((res) => res.data)
      .catch((err: unknown) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return { content: [], items: [], totalElements: 0 };
        }
        throw err;
      });
  },
};
