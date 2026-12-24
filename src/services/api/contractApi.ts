import { apiClient } from "./client.ts";

export type BackendContractStatus =
  | "ACTIVE"
  | "EXPIRING_SOON"
  | "LIQUIDATED"
  | "TERMINATED"
  | "EXPIRED";
export type ContractDocumentCategory =
  | "ORIGINAL_CONTRACT"
  | "RENEWAL_ANNEX"
  | "CHECKOUT_HANDOVER"
  | "OTHER";

export interface ContractDocumentResponse {
  id: string;
  contractId: string;
  renewalId?: string | null;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  documentCategory: ContractDocumentCategory;
  uploadedAt: string;
}

export interface ContractRenewalResponse {
  id: string;
  sequenceNo?: number;
  signedOn?: string;
  previousEndOn?: string;
  effectiveFrom: string;
  newEndOn: string;
  monthlyRent: number;
  createdAt?: string;
}

export interface ContractSummaryResponse {
  id: string;
  contractCode?: string;
  tenantId: string;
  tenantName: string;
  tenantPhone?: string;
  roomId?: string;
  roomNumber: string;
  bedId?: string;
  bedCode: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  status: BackendContractStatus;
}

export interface ContractDetailResponse extends ContractSummaryResponse {
  contractDocumentUrl?: string;
  signedAt?: string;
  checkedOutAt?: string;
  createdAt?: string;
  documents?: ContractDocumentResponse[];
  renewals?: ContractRenewalResponse[];
}

export interface PaginatedContractResponse<T> {
  content?: T[];
  items?: T[];
  totalElements?: number;
  number?: number;
  size?: number;
  totalPages?: number;
}

export const contractApi = {
  getAdminContracts: (params?: {
    search?: string;
    status?: BackendContractStatus;
    page?: number;
    size?: number;
  }): Promise<PaginatedContractResponse<ContractSummaryResponse>> => {
    return apiClient
      .get<PaginatedContractResponse<ContractSummaryResponse>>("/admin/contracts", { params })
      .then((res) => res.data);
  },

  getAdminContractById: (id: string): Promise<ContractDetailResponse> => {
    return apiClient
      .get<ContractDetailResponse>(`/admin/contracts/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  renewContract: (
    id: string,
    newEndDate: string,
    annexDocuments?: File[],
  ): Promise<ContractDetailResponse> => {
    const formData = new FormData();
    formData.append("newEndDate", newEndDate);
    (annexDocuments ?? []).forEach((file) => formData.append("annexDocuments", file));
    return apiClient
      .post<ContractDetailResponse>(`/admin/contracts/${encodeURIComponent(id)}/renew`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  terminateContract: (
    id: string,
    bedStatusAfterCheckout: "AVAILABLE" | "MAINTENANCE" = "AVAILABLE",
  ): Promise<ContractDetailResponse> => {
    return apiClient
      .post<ContractDetailResponse>(`/admin/contracts/${encodeURIComponent(id)}/terminate`, {
        bedStatusAfterCheckout,
        handoverConfirmed: true,
      })
      .then((res) => res.data);
  },

  uploadDocuments: (
    id: string,
    category: ContractDocumentCategory,
    files: File[],
    renewalId?: string,
  ): Promise<ContractDocumentResponse[]> => {
    const formData = new FormData();
    formData.append("category", category);
    if (renewalId) formData.append("renewalId", renewalId);
    files.forEach((file) => formData.append("files", file));
    return apiClient
      .post<ContractDocumentResponse[]>(
        `/admin/contracts/${encodeURIComponent(id)}/documents`,
        formData,
      )
      .then((res) => res.data);
  },

  getAdminDocumentContent: (contractId: string, documentId: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(
        `/admin/contracts/${encodeURIComponent(contractId)}/documents/${encodeURIComponent(documentId)}/content`,
        { responseType: "blob" },
      )
      .then((res) => res.data);
  },

  deleteDocument: (id: string, documentId: string): Promise<void> => {
    return apiClient
      .delete(
        `/admin/contracts/${encodeURIComponent(id)}/documents/${encodeURIComponent(documentId)}`,
      )
      .then(() => undefined);
  },

  getMyContractHistory: (): Promise<ContractDetailResponse[]> => {
    return apiClient
      .get<ContractDetailResponse[]>("/tenant/contracts")
      .then((res) => (Array.isArray(res.data) ? res.data : []));
  },

  getMyContracts: (): Promise<ContractDetailResponse[] | PaginatedContractResponse<ContractDetailResponse>> => {
    return apiClient
      .get<ContractDetailResponse[] | PaginatedContractResponse<ContractDetailResponse>>(
        "/tenant/contracts/me",
      )
      .then((res) => res.data);
  },

  getMyContractById: (id: string): Promise<ContractDetailResponse> => {
    return apiClient
      .get<ContractDetailResponse>(`/tenant/contracts/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  getTenantDocumentContent: (contractId: string, documentId: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(
        `/tenant/contracts/${encodeURIComponent(contractId)}/documents/${encodeURIComponent(documentId)}/content`,
        { responseType: "blob" },
      )
      .then((res) => res.data);
  },
};
