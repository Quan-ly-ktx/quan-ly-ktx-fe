import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vehicleApi } from "./vehicleApi.ts";
import type { TenantVehicle, VehicleChangeRequest } from "../../types/tenant.ts";

type VehicleStatus = "PENDING" | "ACTIVE" | "REJECTED" | "REVOKED" | "CANCELLED" | "REPLACED";

// Tenant vehicle hooks
export function useMyVehicle() {
  return useQuery({
    queryKey: ["my-vehicle"],
    queryFn: () => vehicleApi.getMyVehicle(),
  });
}

export function useMyVehicles() {
  return useQuery({
    queryKey: ["my-vehicles"],
    queryFn: () => vehicleApi.getVehicles(),
  });
}

export function useRegisterVehicle() {
  const queryClient = useQueryClient();

  return useMutation<TenantVehicle, Error, FormData>({
    mutationFn: (formData) => vehicleApi.registerVehicle(Object.fromEntries(formData) as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-vehicle"] });
      queryClient.invalidateQueries({ queryKey: ["my-vehicles"] });
    },
  });
}

// Vehicle change request hooks (tenant)
export function useVehicleChangeRequests() {
  return useQuery({
    queryKey: ["vehicle-change-requests"],
    queryFn: () => vehicleApi.getVehicleChangeRequests(),
  });
}

export function useCreateVehicleChangeRequest() {
  const queryClient = useQueryClient();

  return useMutation<VehicleChangeRequest, Error, FormData>({
    mutationFn: (formData) =>
      vehicleApi.createVehicleChangeRequest(Object.fromEntries(formData) as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicle-change-requests"] });
    },
  });
}

export function useVehicleChangeRequest(id: string) {
  return useQuery({
    queryKey: ["vehicle-change-request", id],
    queryFn: () => vehicleApi.getVehicleChangeRequest(id),
    enabled: !!id,
  });
}

// Admin vehicle hooks
export function useAdminVehicles(params?: { search?: string; status?: VehicleStatus }, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-vehicles", params],
    queryFn: () => vehicleApi.getAdminVehicles(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminVehicle(id: string) {
  return useQuery({
    queryKey: ["admin-vehicle", id],
    queryFn: () => vehicleApi.getAdminVehicle(id),
    enabled: !!id,
  });
}

export function useCreateAdminVehicle() {
  const queryClient = useQueryClient();

  return useMutation<TenantVehicle, Error, { tenantId: string; vehicleType: string; brand: string; color: string }>({
    mutationFn: (data) => vehicleApi.createAdminVehicle(data.tenantId, data.vehicleType, data.brand, data.color),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
    },
  });
}

export function useIssueVehicleCard() {
  const queryClient = useQueryClient();

  return useMutation<TenantVehicle, Error, { id: string; cardCode: string }>({
    mutationFn: ({ id, cardCode }) => vehicleApi.issueVehicleCard(id, cardCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
    },
  });
}

export function useRejectVehicle() {
  const queryClient = useQueryClient();

  return useMutation<TenantVehicle, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) => vehicleApi.rejectVehicle(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
    },
  });
}

export function useRevokeVehicleCard() {
  const queryClient = useQueryClient();

  return useMutation<TenantVehicle, Error, string>({
    mutationFn: (id) => vehicleApi.revokeVehicleCard(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
    },
  });
}

export function useDeleteVehicle() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => vehicleApi.deleteVehicle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
    },
  });
}

// Admin vehicle change request hooks
export function useAdminVehicleChangeRequests(params?: { search?: string; status?: string }) {
  return useQuery({
    queryKey: ["admin-vehicle-change-requests", params],
    queryFn: () => vehicleApi.getAdminVehicleChangeRequests(params),
  });
}

export function useAdminVehicleChangeRequest(id: string) {
  return useQuery({
    queryKey: ["admin-vehicle-change-request", id],
    queryFn: () => vehicleApi.getAdminVehicleChangeRequest(id),
    enabled: !!id,
  });
}

export function useApproveVehicleChangeRequest() {
  const queryClient = useQueryClient();

  return useMutation<VehicleChangeRequest, Error, string>({
    mutationFn: (id) => vehicleApi.approveVehicleChangeRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicle-change-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["vehicle-change-requests"] });
    },
  });
}

export function useRejectVehicleChangeRequest() {
  const queryClient = useQueryClient();

  return useMutation<VehicleChangeRequest, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) => vehicleApi.rejectVehicleChangeRequest(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicle-change-requests"] });
      queryClient.invalidateQueries({ queryKey: ["vehicle-change-requests"] });
    },
  });
}