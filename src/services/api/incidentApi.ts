import axios from "axios";
import { apiClient } from "./client.ts";

export type IncidentCategory =
  | "ELECTRIC"
  | "WATER"
  | "INTERNET"
  | "FURNITURE"
  | "AMENITY"
  | "OTHER";

export type IncidentPriority = "URGENT" | "HIGH" | "NORMAL";

export type IncidentStatus =
  | "UNASSIGNED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface IncidentPartInput {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface IncidentPart extends IncidentPartInput {
  totalPrice: number;
}

export interface IncidentTicket {
  id: string;
  ticketCode?: string;
  roomId?: string;
  roomNumber?: string;
  roomCode?: string;
  floor?: number;
  bedId?: string | null;
  bedCode?: string | null;
  reporterTenantId?: string;
  tenantId?: string;
  reporterName?: string;
  tenantName?: string;
  reporterPhone?: string;
  tenantPhone?: string;
  reporterIdCard?: string;
  category: IncidentCategory;
  title: string;
  description?: string;
  priority: IncidentPriority;
  status: IncidentStatus;
  assigneeStaffId?: string | null;
  technicianId?: string | null;
  assigneeName?: string | null;
  technicianName?: string | null;
  assigneePhone?: string | null;
  reportImageFileKey?: string | null;
  reportImageUrl?: string | null;
  attachments?: string[];
  deadlineAt?: string | null;
  dueDate?: string | null;
  resolutionNotes?: string | null;
  resolutionNote?: string | null;
  resolutionImageFileKey?: string | null;
  resolutionImageUrl?: string | null;
  completionImages?: string[];
  parts?: IncidentPart[];
  totalPartsCost?: number;
  createdAt: string;
  resolvedAt?: string | null;
  completedAt?: string | null;
  updatedAt?: string;
}

export interface PaginatedIncidentResponse<T> {
  content?: T[];
  items?: T[];
  totalElements?: number;
  total?: number;
  page?: number;
  number?: number;
  size?: number;
  totalPages?: number;
}

export interface TenantIncidentQueryParams {
  page?: number;
  size?: number;
  status?: IncidentStatus;
}

export interface AdminIncidentQueryParams {
  page?: number;
  size?: number;
  status?: IncidentStatus;
  priority?: IncidentPriority;
  category?: IncidentCategory;
  assigneeStaffId?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
}

export interface TechnicianIncidentQueryParams {
  page?: number;
  size?: number;
  status?: IncidentStatus;
}

export interface CreateIncidentRequest {
  roomId?: string;
  bedId?: string;
  reporterTenantId?: string;
  assigneeStaffId?: string;
  category: IncidentCategory;
  title: string;
  description: string;
  priority?: IncidentPriority;
  suggestedPriority?: IncidentPriority;
  deadlineAt?: string;
  reportImage?: File;
  reportImageFileKey?: string;
  attachments?: string[];
}

export interface AssignIncidentRequest {
  assigneeStaffId?: string;
  technicianId?: string;
  priority?: IncidentPriority;
  dueDate?: string;
  deadlineAt?: string;
}

export interface UpdateTicketRequest {
  assigneeStaffId?: string;
  status?: IncidentStatus;
  resolutionNotes?: string;
  deadlineAt?: string;
  resolutionImageFileKey?: string;
}

export interface StartIncidentRequest {
  note?: string;
}

export interface CompleteIncidentRequest {
  resolutionNote: string;
  resolutionImage?: File;
  completionImages?: string[];
  parts?: IncidentPartInput[];
}

export function calculateIncidentPartsTotal(parts?: IncidentPartInput[]): number {
  if (!parts || parts.length === 0) return 0;
  return parts.reduce((sum, part) => {
    const qty = Number.isFinite(part.quantity) ? Math.max(0, part.quantity) : 0;
    const price = Number.isFinite(part.unitPrice) ? Math.max(0, part.unitPrice) : 0;
    return sum + qty * price;
  }, 0);
}

export function extractIncidentItems(
  res?: PaginatedIncidentResponse<IncidentTicket>,
): IncidentTicket[] {
  if (!res) return [];
  return res.content ?? res.items ?? [];
}

export const incidentApi = {
  getTenantIncidents: (
    params?: TenantIncidentQueryParams,
  ): Promise<PaginatedIncidentResponse<IncidentTicket>> => {
    return apiClient
      .get<PaginatedIncidentResponse<IncidentTicket>>("/tenant/tickets", { params })
      .then((res) => res.data)
      .catch((err: unknown) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return { content: [], items: [], totalElements: 0 };
        }
        throw err;
      });
  },

  getTenantTicketById: (id: string): Promise<IncidentTicket> => {
    return apiClient
      .get<IncidentTicket>(`/tenant/tickets/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  getTenantTicketReportImage: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/tenant/tickets/${encodeURIComponent(id)}/report-image`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  getTenantTicketResolutionImage: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/tenant/tickets/${encodeURIComponent(id)}/resolution-image`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  createTenantIncident: (payload: CreateIncidentRequest): Promise<IncidentTicket> => {
    const formData = new FormData();
    if (payload.roomId) formData.append("roomId", payload.roomId);
    if (payload.bedId) formData.append("bedId", payload.bedId);
    formData.append("title", payload.title);
    formData.append("description", payload.description);
    formData.append("category", payload.category);
    if (payload.priority) formData.append("priority", payload.priority);
    if (payload.reportImage instanceof File) {
      formData.append("reportImage", payload.reportImage);
    } else if (payload.reportImageFileKey) {
      formData.append("reportImageFileKey", payload.reportImageFileKey);
    }
    return apiClient
      .post<IncidentTicket>("/tenant/tickets", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  getAdminTickets: (
    params?: AdminIncidentQueryParams,
  ): Promise<PaginatedIncidentResponse<IncidentTicket>> => {
    return apiClient
      .get<PaginatedIncidentResponse<IncidentTicket>>("/admin/tickets", { params })
      .then((res) => res.data);
  },

  getAdminTicketById: (id: string): Promise<IncidentTicket> => {
    return apiClient
      .get<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  getAdminTicketReportImage: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/admin/tickets/${encodeURIComponent(id)}/report-image`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  getAdminTicketResolutionImage: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/admin/tickets/${encodeURIComponent(id)}/resolution-image`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  uploadAdminTicketReportImage: (id: string, file: File): Promise<IncidentTicket> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}/report-image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  uploadAdminTicketResolutionImage: (id: string, file: File): Promise<IncidentTicket> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}/resolution-image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  createAdminTicket: (payload: CreateIncidentRequest): Promise<IncidentTicket> => {
    return apiClient
      .post<IncidentTicket>("/admin/tickets", payload)
      .then((res) => res.data);
  },

  getAdminIncidents: (
    params?: AdminIncidentQueryParams,
  ): Promise<PaginatedIncidentResponse<IncidentTicket>> => {
    return apiClient
      .get<PaginatedIncidentResponse<IncidentTicket>>("/admin/tickets", { params })
      .then((res) => res.data);
  },

  assignIncident: (
    id: string,
    payload: AssignIncidentRequest,
  ): Promise<IncidentTicket> => {
    const body = {
      assigneeStaffId: payload.assigneeStaffId ?? payload.technicianId,
    };
    return apiClient
      .patch<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}/assign`, body)
      .then((res) => res.data);
  },

  updateAdminTicket: (
    id: string,
    payload: UpdateTicketRequest,
  ): Promise<IncidentTicket> => {
    return apiClient
      .put<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}`, payload)
      .then((res) => res.data);
  },

  updateTicketStatus: (
    id: string,
    status: IncidentStatus,
  ): Promise<IncidentTicket> => {
    return apiClient
      .patch<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}/status`, null, {
        params: { status },
      })
      .then((res) => res.data);
  },

  resolveTicket: (
    id: string,
    payload: UpdateTicketRequest,
  ): Promise<IncidentTicket> => {
    return apiClient
      .patch<IncidentTicket>(`/admin/tickets/${encodeURIComponent(id)}/resolution`, payload)
      .then((res) => res.data);
  },

  getTechnicianIncidents: (
    params?: TechnicianIncidentQueryParams,
  ): Promise<PaginatedIncidentResponse<IncidentTicket>> => {
    return apiClient
      .get<PaginatedIncidentResponse<IncidentTicket>>("/technician/tickets", { params })
      .then((res) => res.data)
      .catch((err: unknown) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return { content: [], items: [], totalElements: 0 };
        }
        throw err;
      });
  },

  getTechnicianTicketById: (id: string): Promise<IncidentTicket> => {
    return apiClient
      .get<IncidentTicket>(`/technician/tickets/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  getTechnicianTicketReportImage: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/technician/tickets/${encodeURIComponent(id)}/report-image`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  getTechnicianTicketResolutionImage: (id: string): Promise<Blob> => {
    return apiClient
      .get<Blob>(`/technician/tickets/${encodeURIComponent(id)}/resolution-image`, {
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  uploadTechnicianTicketResolutionImage: (id: string, file: File): Promise<IncidentTicket> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<IncidentTicket>(
        `/technician/tickets/${encodeURIComponent(id)}/resolution-image`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      )
      .then((res) => res.data);
  },

  startIncident: (
    id: string,
    payload?: StartIncidentRequest,
  ): Promise<IncidentTicket> => {
    return apiClient
      .patch<IncidentTicket>(`/technician/tickets/${encodeURIComponent(id)}/start`, payload ?? {})
      .then((res) => res.data);
  },

  completeIncident: (
    id: string,
    payload: CompleteIncidentRequest,
  ): Promise<IncidentTicket> => {
    const normalizedParts = payload.parts ?? [];
    const totalPartsCost = calculateIncidentPartsTotal(normalizedParts);
    const { resolutionImage, ...restPayload } = payload;
    const jsonBody = {
      ...restPayload,
      resolutionNotes: payload.resolutionNote,
      parts: normalizedParts,
      totalPartsCost,
    };

    if (resolutionImage instanceof File) {
      const formData = new FormData();
      formData.append(
        "data",
        new Blob([JSON.stringify(jsonBody)], { type: "application/json" }),
      );
      formData.append("resolutionImage", resolutionImage);
      return apiClient
        .patch<IncidentTicket>(`/technician/tickets/${encodeURIComponent(id)}/complete`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then((res) => res.data);
    }

    return apiClient
      .patch<IncidentTicket>(`/technician/tickets/${encodeURIComponent(id)}/complete`, jsonBody)
      .then((res) => res.data);
  },
};
