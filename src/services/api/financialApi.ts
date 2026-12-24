import { apiClient, unwrapSingle } from "./client.ts";

export type BackendExpenseType =
  | "ELECTRICITY"
  | "WATER"
  | "INTERNET"
  | "SALARY"
  | "OTHER";

export interface FacilityExpenseReceiptResponse {
  available: boolean;
  contentUrl?: string;
}

export interface FacilityExpenseResponse {
  id: string;
  expenseType: BackendExpenseType;
  title: string;
  amount: number;
  expenseDate: string;
  invoiceCode?: string | null;
  notes?: string | null;
  recordedByStaffId?: string | null;
  recordedByStaffName?: string | null;
  receipt?: FacilityExpenseReceiptResponse | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFacilityExpenseRequest {
  expenseType: BackendExpenseType;
  title: string;
  amount: number;
  expenseDate: string;
  invoiceCode?: string;
  notes?: string;
}

export type UpdateFacilityExpenseRequest = CreateFacilityExpenseRequest;

export interface PaginatedExpenseResponse<T> {
  content?: T[];
  items?: T[];
  totalElements?: number;
  number?: number;
  size?: number;
  totalPages?: number;
}

export interface FinancialReportPaidInvoiceItem {
  invoiceId: string;
  invoiceCode: string;
  tenantName: string;
  roomNumber: string;
  bedCode: string;
  amount: number;
  paymentMethod: "CASH" | "VIETQR_TRANSFER";
  confirmedAt?: string;
}

export interface FinancialReportMaintenanceTicketItem {
  ticketId: string;
  ticketCode: string;
  title: string;
  roomNumber: string;
  resolvedAt?: string;
  partsCost: number;
}

export interface EstimatedNetProfitReportResponse {
  period: string;
  periodStartDate: string;
  periodEndDate: string;
  label: string;
  disclaimer: string;
  expectedRentRevenue: number;
  collectedRentRevenue: number;
  maintenancePartsCost: number;
  facilityExpenseTotal: number;
  totalExpenses: number;
  estimatedNetProfit: number;
  expenseBreakdownByType: Record<string, number>;
  totalInvoiceCount: number;
  paidInvoiceCount: number;
  completedTicketCount: number;
  facilityExpenseCount: number;
  paidInvoices: FinancialReportPaidInvoiceItem[];
  completedMaintenanceTickets: FinancialReportMaintenanceTicketItem[];
  facilityExpenses: FacilityExpenseResponse[];
}

export const financialApi = {
  getExpenses: (params?: {
    period?: string;
    expenseType?: BackendExpenseType;
    search?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedExpenseResponse<FacilityExpenseResponse>> => {
    return apiClient
      .get<PaginatedExpenseResponse<FacilityExpenseResponse>>("/admin/expenses", {
        params: { size: 200, ...params },
      })
      .then((res) => res.data);
  },

  getExpenseById: (id: string): Promise<FacilityExpenseResponse> => {
    return apiClient
      .get<FacilityExpenseResponse>(`/admin/expenses/${encodeURIComponent(id)}`)
      .then((res) => unwrapSingle<FacilityExpenseResponse>(res.data));
  },

  createExpense: (
    payload: CreateFacilityExpenseRequest,
  ): Promise<FacilityExpenseResponse> => {
    return apiClient
      .post<FacilityExpenseResponse>("/admin/expenses", payload)
      .then((res) => unwrapSingle<FacilityExpenseResponse>(res.data));
  },

  updateExpense: (
    id: string,
    payload: UpdateFacilityExpenseRequest,
  ): Promise<FacilityExpenseResponse> => {
    return apiClient
      .put<FacilityExpenseResponse>(
        `/admin/expenses/${encodeURIComponent(id)}`,
        payload,
      )
      .then((res) => unwrapSingle<FacilityExpenseResponse>(res.data));
  },

  deleteExpense: (id: string): Promise<void> => {
    return apiClient
      .delete(`/admin/expenses/${encodeURIComponent(id)}`)
      .then(() => undefined);
  },

  uploadExpenseReceipt: (
    id: string,
    file: File,
  ): Promise<FacilityExpenseResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<FacilityExpenseResponse>(
        `/admin/expenses/${encodeURIComponent(id)}/receipt`,
        formData,
      )
      .then((res) => unwrapSingle<FacilityExpenseResponse>(res.data));
  },

  deleteExpenseReceipt: (id: string): Promise<FacilityExpenseResponse> => {
    return apiClient
      .delete<FacilityExpenseResponse>(
        `/admin/expenses/${encodeURIComponent(id)}/receipt`,
      )
      .then((res) => unwrapSingle<FacilityExpenseResponse>(res.data));
  },

  getExpenseReceiptContent: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/admin/expenses/${encodeURIComponent(id)}/receipt/content`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  getNetProfitReport: (
    period?: string,
  ): Promise<EstimatedNetProfitReportResponse> => {
    return apiClient
      .get<EstimatedNetProfitReportResponse>(
        "/admin/financial-reports/net-profit",
        { params: period ? { period } : undefined },
      )
      .then((res) => unwrapSingle<EstimatedNetProfitReportResponse>(res.data));
  },

  exportNetProfitReport: (
    period: string,
    format: "XLSX" | "PDF",
  ): Promise<Blob> => {
    return apiClient
      .get<Blob>("/admin/financial-reports/net-profit/export", {
        params: { period, format },
        responseType: "blob",
      })
      .then((res) => res.data);
  },
};
