import { apiClient, unwrapList, unwrapSingle } from "./client.ts";

export type BackendInvoiceStatus = "DEBT" | "PENDING_CONFIRMATION" | "PAID";
export type BackendPaymentMethod = "CASH" | "VIETQR_TRANSFER";

export interface PaymentTransactionResponse {
  id: string;
  receiptCode: string;
  amount: number;
  paymentMethod: BackendPaymentMethod;
  confirmedByStaffId?: string;
  confirmedByStaffName?: string;
  confirmedAt?: string;
}

export interface InvoiceProofResponse {
  available: boolean;
  submittedAt?: string;
  contentUrl?: string;
}

export interface VietQrInfoResponse {
  bankBin: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  transferContent: string;
  qrPayload: string;
}

export interface InvoiceSummaryResponse {
  id: string;
  invoiceCode: string;
  contractId: string;
  contractCode?: string;
  tenantId: string;
  tenantCode?: string;
  tenantName: string;
  tenantPhone?: string;
  tenantIdCardNumber?: string;
  tenantEmail?: string;
  roomNumber: string;
  bedCode: string;
  billingPeriod: string;
  amount: number;
  dueOn: string;
  status: BackendInvoiceStatus;
  overdue: boolean;
  overdueDays: number;
  proofAvailable: boolean;
  proofSubmittedAt?: string;
  payment?: PaymentTransactionResponse | null;
  issuedAt?: string;
}

export interface InvoiceDetailResponse extends InvoiceSummaryResponse {
  proof?: InvoiceProofResponse | null;
  vietQr?: VietQrInfoResponse | null;
}

export interface InvoiceSummaryStatsResponse {
  billingPeriod?: string;
  paidAmount: number;
  paidCount: number;
  unpaidInTermAmount: number;
  unpaidInTermCount: number;
  overdueAmount: number;
  overdueCount: number;
  pendingConfirmationAmount: number;
  pendingConfirmationCount: number;
  totalExpectedAmount: number;
  totalInvoiceCount: number;
}

export interface InvoiceBatchIssuanceResponse {
  billingPeriod: string;
  eligibleContractCount: number;
  issuedCount: number;
  skippedExistingCount: number;
  issuedInvoices: InvoiceSummaryResponse[];
}

export interface AdminInvoiceQueryParams {
  search?: string;
  status?: BackendInvoiceStatus;
  billingPeriod?: string;
  overdueOnly?: boolean;
  page?: number;
  size?: number;
}

export interface PaginatedInvoiceResponse<T> {
  content?: T[];
  items?: T[];
  totalElements?: number;
  number?: number;
  size?: number;
  totalPages?: number;
}

export const invoiceApi = {
  getAdminInvoices: (
    params?: AdminInvoiceQueryParams,
  ): Promise<PaginatedInvoiceResponse<InvoiceSummaryResponse>> => {
    return apiClient
      .get<PaginatedInvoiceResponse<InvoiceSummaryResponse>>("/admin/invoices", {
        params: { size: 200, ...params },
      })
      .then((res) => res.data);
  },

  getAdminInvoiceSummary: (
    billingPeriod?: string,
  ): Promise<InvoiceSummaryStatsResponse> => {
    return apiClient
      .get<InvoiceSummaryStatsResponse>("/admin/invoices/summary", {
        params: billingPeriod ? { billingPeriod } : undefined,
      })
      .then((res) => unwrapSingle<InvoiceSummaryStatsResponse>(res.data));
  },

  getAdminInvoiceById: (id: string): Promise<InvoiceDetailResponse> => {
    return apiClient
      .get<InvoiceDetailResponse>(`/admin/invoices/${encodeURIComponent(id)}`)
      .then((res) => unwrapSingle<InvoiceDetailResponse>(res.data));
  },

  issueMonthlyBatch: (
    billingPeriod?: string,
  ): Promise<InvoiceBatchIssuanceResponse> => {
    return apiClient
      .post<InvoiceBatchIssuanceResponse>(
        "/admin/invoices/issue-batch",
        billingPeriod ? { billingPeriod } : {},
      )
      .then((res) => unwrapSingle<InvoiceBatchIssuanceResponse>(res.data));
  },

  getAdminInvoiceProofContent: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/admin/invoices/${encodeURIComponent(id)}/proof/content`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  confirmCashPayment: (id: string): Promise<InvoiceDetailResponse> => {
    return apiClient
      .patch<InvoiceDetailResponse>(
        `/admin/invoices/${encodeURIComponent(id)}/confirm-cash`,
      )
      .then((res) => unwrapSingle<InvoiceDetailResponse>(res.data));
  },

  confirmTransferPayment: (id: string): Promise<InvoiceDetailResponse> => {
    return apiClient
      .patch<InvoiceDetailResponse>(
        `/admin/invoices/${encodeURIComponent(id)}/confirm-transfer`,
      )
      .then((res) => unwrapSingle<InvoiceDetailResponse>(res.data));
  },

  rejectInvoiceProof: (id: string): Promise<InvoiceDetailResponse> => {
    return apiClient
      .patch<InvoiceDetailResponse>(
        `/admin/invoices/${encodeURIComponent(id)}/reject-proof`,
      )
      .then((res) => unwrapSingle<InvoiceDetailResponse>(res.data));
  },

  getTenantInvoices: (
    status?: BackendInvoiceStatus,
  ): Promise<InvoiceDetailResponse[]> => {
    return apiClient
      .get<InvoiceDetailResponse[]>("/tenant/invoices", {
        params: status ? { status } : undefined,
      })
      .then((res) => unwrapList<InvoiceDetailResponse>(res.data));
  },

  getTenantInvoiceById: (id: string): Promise<InvoiceDetailResponse> => {
    return apiClient
      .get<InvoiceDetailResponse>(`/tenant/invoices/${encodeURIComponent(id)}`)
      .then((res) => unwrapSingle<InvoiceDetailResponse>(res.data));
  },

  submitTenantInvoiceProof: (
    id: string,
    file: File,
  ): Promise<InvoiceDetailResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<InvoiceDetailResponse>(
        `/tenant/invoices/${encodeURIComponent(id)}/proof`,
        formData,
      )
      .then((res) => unwrapSingle<InvoiceDetailResponse>(res.data));
  },

  getTenantInvoiceProofContent: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/tenant/invoices/${encodeURIComponent(id)}/proof/content`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },
};
