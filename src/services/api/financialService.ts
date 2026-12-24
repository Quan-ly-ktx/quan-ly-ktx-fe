import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  financialApi,
  type BackendExpenseType,
  type CreateFacilityExpenseRequest,
  type FacilityExpenseResponse,
  type UpdateFacilityExpenseRequest,
} from "./financialApi.ts";

export function useAdminExpenses(
  params?: {
    period?: string;
    expenseType?: BackendExpenseType;
    search?: string;
    page?: number;
    size?: number;
  },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["admin-expenses", params],
    queryFn: () => financialApi.getExpenses(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminExpense(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-expense", id],
    queryFn: () => financialApi.getExpenseById(id),
    enabled: (options?.enabled ?? true) && !!id,
  });
}

export function useCreateFacilityExpense() {
  const queryClient = useQueryClient();

  return useMutation<FacilityExpenseResponse, Error, CreateFacilityExpenseRequest>({
    mutationFn: (payload) => financialApi.createExpense(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
    },
  });
}

export function useUpdateFacilityExpense() {
  const queryClient = useQueryClient();

  return useMutation<
    FacilityExpenseResponse,
    Error,
    { id: string; payload: UpdateFacilityExpenseRequest }
  >({
    mutationFn: ({ id, payload }) => financialApi.updateExpense(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
    },
  });
}

export function useDeleteFacilityExpense() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => financialApi.deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
    },
  });
}

export function useUploadExpenseReceipt() {
  const queryClient = useQueryClient();

  return useMutation<FacilityExpenseResponse, Error, { id: string; file: File }>({
    mutationFn: ({ id, file }) => financialApi.uploadExpenseReceipt(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
    },
  });
}

export function useDeleteExpenseReceipt() {
  const queryClient = useQueryClient();

  return useMutation<FacilityExpenseResponse, Error, string>({
    mutationFn: (id) => financialApi.deleteExpenseReceipt(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
    },
  });
}

export function useFinancialNetProfitReport(
  period?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["financial-net-profit", period],
    queryFn: () => financialApi.getNetProfitReport(period),
    enabled: options?.enabled ?? true,
  });
}
