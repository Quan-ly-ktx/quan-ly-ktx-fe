import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userApi } from "./userApi.ts";
import type { TechnicianResponse } from "../../types/technician.ts";
import type { TenantRecord } from "../../types/tenant.ts";

export function useTechnicians(params?: {
  active?: boolean;
  search?: string;
  page?: number;
  size?: number;
}) {
  return useQuery({
    queryKey: ["technicians", params],
    queryFn: () => userApi.getTechnicians(params),
  });
}

export function useTechnician(id: string) {
  return useQuery({
    queryKey: ["technician", id],
    queryFn: () => userApi.getTechnician(id),
    enabled: !!id,
  });
}

export function useCreateTechnician() {
  const queryClient = useQueryClient();

  return useMutation<TechnicianResponse, Error, { fullName: string; email: string; phone: string; password: string }>({
    mutationFn: (data) => userApi.createTechnician(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
    },
  });
}

export function useUpdateTechnician(id: string) {
  const queryClient = useQueryClient();

  return useMutation<TechnicianResponse, Error, { fullName?: string; email?: string; phone?: string }>({
    mutationFn: (data) => userApi.updateTechnician(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
      queryClient.invalidateQueries({ queryKey: ["technician", id] });
    },
  });
}

export function useToggleTechnicianStatus() {
  const queryClient = useQueryClient();

  return useMutation<TechnicianResponse, Error, { id: string; active: boolean }>({
    mutationFn: ({ id, active }) => userApi.toggleTechnicianStatus(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
    },
  });
}

export function useResetTechnicianPassword() {
  const queryClient = useQueryClient();

  return useMutation<{ temporaryPassword: string }, Error, string>({
    mutationFn: (id) => userApi.resetTechnicianPassword(id),
  });
}

export function useTenants(params?: { search?: string; roomId?: string; status?: string; page?: number; size?: number }, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenants", params],
    queryFn: () => userApi.getTenants(params),
    enabled: options?.enabled ?? true,
  });
}

export function useTenant(id: string) {
  return useQuery({
    queryKey: ["tenant", id],
    queryFn: () => userApi.getTenant(id),
    enabled: !!id,
  });
}

export function useUpdateTenant(id: string) {
  const queryClient = useQueryClient();

  return useMutation<TenantRecord, Error, Partial<TenantRecord>>({
    mutationFn: (data) => userApi.updateTenant(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["tenant", id] });
    },
  });
}

export function useResetTenantPassword() {
  return useMutation<{ temporaryPassword: string }, Error, string>({
    mutationFn: (id) => userApi.resetTenantPassword(id),
  });
}