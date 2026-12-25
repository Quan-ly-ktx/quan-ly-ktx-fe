import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { violationApi } from "./violationApi.ts";
import type {
  CreateViolationRequest,
  GetAdminViolationsParams,
  GetTenantViolationsParams,
  UpdateViolationRequest,
  ViolationRecord,
} from "../../types/violation.ts";

export function useAdminViolations(params?: GetAdminViolationsParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-violations", params],
    queryFn: () => violationApi.getAdminViolations(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminViolation(id?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-violation", id],
    queryFn: () => violationApi.getAdminViolationById(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
}

export function useCreateViolation() {
  const queryClient = useQueryClient();

  return useMutation<ViolationRecord, Error, CreateViolationRequest>({
    mutationFn: (payload) => violationApi.createViolation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-violations"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-violations"] });
    },
  });
}

export function useUpdateViolation() {
  const queryClient = useQueryClient();

  return useMutation<ViolationRecord, Error, { id: string; payload: UpdateViolationRequest }>({
    mutationFn: ({ id, payload }) => violationApi.updateViolation(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-violations"] });
      queryClient.invalidateQueries({ queryKey: ["admin-violation", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["tenant-violations"] });
    },
  });
}

export function useDeleteViolation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => violationApi.deleteViolation(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin-violations"] });
      queryClient.invalidateQueries({ queryKey: ["admin-violation", id] });
      queryClient.invalidateQueries({ queryKey: ["tenant-violations"] });
    },
  });
}

export function useTenantViolations(params?: GetTenantViolationsParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-violations", params],
    queryFn: () => violationApi.getTenantViolations(params),
    enabled: options?.enabled ?? true,
  });
}
