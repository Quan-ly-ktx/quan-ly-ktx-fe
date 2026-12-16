import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { violationApi } from "./violationApi.ts";
import type {
  CreateViolationRequest,
  GetAdminViolationsParams,
  GetTenantViolationsParams,
  ViolationRecord,
} from "../../types/violation.ts";

export function useAdminViolations(params?: GetAdminViolationsParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-violations", params],
    queryFn: () => violationApi.getAdminViolations(params),
    enabled: options?.enabled ?? true,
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

export function useTenantViolations(params?: GetTenantViolationsParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-violations", params],
    queryFn: () => violationApi.getTenantViolations(params),
    enabled: options?.enabled ?? true,
  });
}
