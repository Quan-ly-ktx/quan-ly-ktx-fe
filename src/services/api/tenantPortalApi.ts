import { apiClient, unwrapSingle } from "./client.ts";

export interface RoommateSummaryResponse {
  fullName: string;
  bedCode: string;
}

export interface TenantActiveRoomResponse {
  roomId: string;
  roomNumber: string;
  floor: number;
  genderPolicy: "MALE" | "FEMALE";
  totalBeds: number;
  occupiedBeds: number;
  bedId: string;
  bedCode: string;
  contractId: string;
  contractCode: string;
  startDate: string;
  effectiveEndDate: string;
  remainingDays: number;
  effectiveMonthlyRent: number;
  roommates: RoommateSummaryResponse[];
}

export interface TenantDebtSummaryResponse {
  debtInvoiceCount: number;
  debtAmount: number;
  overdueInvoiceCount: number;
  overdueAmount: number;
  pendingConfirmationCount: number;
  pendingConfirmationAmount: number;
  nearestDueDate?: string | null;
}

export interface TenantRoomCardResponse {
  tenantId: string;
  tenantCode?: string;
  fullName: string;
  residentStatus: "ACTIVE" | "CHECKED_OUT";
  hasActiveResidency: boolean;
  statusMessage?: string | null;
  hasHistoryAccess: boolean;
  currentRoom?: TenantActiveRoomResponse | null;
  debtSummary?: TenantDebtSummaryResponse | null;
  unreadNotificationCount: number;
}

export const tenantPortalApi = {
  getRoomCard: (): Promise<TenantRoomCardResponse> => {
    return apiClient
      .get<TenantRoomCardResponse>("/tenant/portal/room-card")
      .then((res) => unwrapSingle<TenantRoomCardResponse>(res.data));
  },
};
