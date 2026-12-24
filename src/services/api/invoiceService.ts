import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  invoiceApi,
  type AdminInvoiceQueryParams,
  type BackendInvoiceStatus,
  type InvoiceBatchIssuanceResponse,
  type InvoiceDetailResponse,
} from "./invoiceApi.ts";

export function useAdminInvoices(
  params?: AdminInvoiceQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["admin-invoices", params],
    queryFn: () => invoiceApi.getAdminInvoices(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminInvoiceSummary(
  billingPeriod?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["admin-invoice-summary", billingPeriod],
    queryFn: () => invoiceApi.getAdminInvoiceSummary(billingPeriod),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminInvoice(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin-invoice", id],
    queryFn: () => invoiceApi.getAdminInvoiceById(id),
    enabled: (options?.enabled ?? true) && !!id,
  });
}

export function useIssueMonthlyBatch() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceBatchIssuanceResponse, Error, string | undefined>({
    mutationFn: (billingPeriod) => invoiceApi.issueMonthlyBatch(billingPeriod),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
    },
  });
}

export function useConfirmCashPayment() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceDetailResponse, Error, string>({
    mutationFn: (id) => invoiceApi.confirmCashPayment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
    },
  });
}

export function useConfirmTransferPayment() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceDetailResponse, Error, string>({
    mutationFn: (id) => invoiceApi.confirmTransferPayment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
      queryClient.invalidateQueries({ queryKey: ["financial-net-profit"] });
    },
  });
}

export function useRejectInvoiceProof() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceDetailResponse, Error, string>({
    mutationFn: (id) => invoiceApi.rejectInvoiceProof(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] });
    },
  });
}

export function useTenantInvoices(
  status?: BackendInvoiceStatus,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["tenant-invoices", status],
    queryFn: () => invoiceApi.getTenantInvoices(status),
    enabled: options?.enabled ?? true,
  });
}

export function useTenantInvoice(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-invoice", id],
    queryFn: () => invoiceApi.getTenantInvoiceById(id),
    enabled: (options?.enabled ?? true) && !!id,
  });
}

export function useSubmitTenantInvoiceProof() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceDetailResponse, Error, { id: string; file: File }>({
    mutationFn: ({ id, file }) => invoiceApi.submitTenantInvoiceProof(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-room-card"] });
    },
  });
}
