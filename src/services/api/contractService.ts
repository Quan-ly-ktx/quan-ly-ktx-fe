import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  contractApi,
  type BackendContractStatus,
  type ContractDetailResponse,
  type ContractDocumentCategory,
} from "./contractApi.ts";

export function useAdminContracts(
  params?: {
    search?: string;
    status?: BackendContractStatus;
    page?: number;
    size?: number;
  },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["admin-contracts", params],
    queryFn: () => contractApi.getAdminContracts(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminContract(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-contract", id],
    queryFn: () => contractApi.getAdminContractById(id),
    enabled: (options?.enabled ?? true) && !!id,
  });
}

export function useTenantMyContracts(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-my-contracts"],
    queryFn: () => contractApi.getMyContractHistory(),
    enabled: options?.enabled ?? true,
  });
}

export function useTenantContract(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-contract", id],
    queryFn: () => contractApi.getMyContractById(id),
    enabled: (options?.enabled ?? true) && !!id,
  });
}

export function useRenewContract() {
  const queryClient = useQueryClient();

  return useMutation<
    ContractDetailResponse,
    Error,
    { id: string; newEndDate: string; annexDocuments?: File[] }
  >({
    mutationFn: ({ id, newEndDate, annexDocuments }) =>
      contractApi.renewContract(id, newEndDate, annexDocuments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contracts"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] });
    },
  });
}

export function useTerminateContract() {
  const queryClient = useQueryClient();

  return useMutation<
    ContractDetailResponse,
    Error,
    { id: string; bedStatusAfterCheckout?: "AVAILABLE" | "MAINTENANCE" } | string
  >({
    mutationFn: (arg) =>
      typeof arg === "string"
        ? contractApi.terminateContract(arg)
        : contractApi.terminateContract(arg.id, arg.bedStatusAfterCheckout),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contracts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-contract"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
    },
  });
}

export function useUploadContractDocuments() {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    Error,
    { id: string; category: ContractDocumentCategory; files: File[]; renewalId?: string }
  >({
    mutationFn: ({ id, category, files, renewalId }) =>
      contractApi.uploadDocuments(id, category, files, renewalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contracts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-contract"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] });
    },
  });
}

export function useDeleteContractDocument() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { id: string; documentId: string }>({
    mutationFn: ({ id, documentId }) => contractApi.deleteDocument(id, documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contracts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-contract"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-my-contracts"] });
    },
  });
}
