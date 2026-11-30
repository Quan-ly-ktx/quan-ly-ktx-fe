import { apiClient } from "./client.ts";
import type { RoomRecord, BedRecord, BedStatus, RoomType, RoomGender } from "../types/room.ts";
import type { TenantRecord, ContractRecord } from "../types/tenant.ts";

type RoomSummaryResponse = {
  id: string;
  roomNumber: string;
  floor: number;
  roomType: RoomType;
  genderPolicy: RoomGender;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  maintenanceBeds: number;
  basePrice: number;
  amenities: { name: string; quantity: number }[];
};

type BedResponse = {
  id: string;
  roomId: string;
  roomNumber: string;
  bedCode: string;
  slotKey: string;
  price: number;
  status: BedStatus;
};

type AmenityItem = { name: string; quantity: number };
type AmenityResponse = { id: string; code: string; name: string };
type OnboardingRequest = {
  fullName: string;
  gender: RoomGender;
  idCardNumber: string;
  phone: string;
  email: string;
  permanentAddress: string;
  dateOfBirth?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  bedId: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
};

type OnboardingResponse = {
  tenant: TenantRecord;
  contract: ContractRecord;
  account: { username: string; email: string; phone: string; initialPassword: string };
};

type RoomDetailResponse = RoomSummaryResponse & {
  beds: BedResponse[];
};

export const roomApi = {
  getRoomMatrix: (params?: { floor?: number; genderPolicy?: RoomGender; search?: string }): Promise<RoomDetailResponse[]> => {
    return apiClient
      .get<RoomDetailResponse[]>("/admin/rooms/matrix", { params })
      .then((res) => res.data);
  },

  getRooms: (params?: { floor?: number; gender?: RoomGender; search?: string }): Promise<RoomSummaryResponse[]> => {
    return apiClient
      .get<RoomSummaryResponse[]>("/admin/rooms", { params })
      .then((res) => res.data);
  },

  getArchivedRooms: (params?: { floor?: number; gender?: RoomGender; search?: string }): Promise<RoomSummaryResponse[]> => {
    return apiClient
      .get<RoomSummaryResponse[]>("/admin/rooms/archived", { params })
      .then((res) => res.data);
  },

  getRoom: (id: string): Promise<RoomDetailResponse> => {
    return apiClient.get<RoomDetailResponse>(`/admin/rooms/${id}`).then((res) => res.data);
  },

  createRoom: (data: {
    roomNumber: string;
    floor: number;
    roomType: RoomType;
    genderPolicy: RoomGender;
    basePrice: number;
    amenities?: AmenityItem[];
  }): Promise<RoomDetailResponse> => {
    return apiClient.post<RoomDetailResponse>("/admin/rooms", data).then((res) => res.data);
  },

  updateRoom: (id: string, data: Partial<{
    roomNumber: string;
    genderPolicy: RoomGender;
    basePrice: number;
    amenities: AmenityItem[];
  }>): Promise<RoomDetailResponse> => {
    return apiClient.put<RoomDetailResponse>(`/admin/rooms/${id}`, data).then((res) => res.data);
  },

  archiveRoom: (id: string): Promise<void> => {
    return apiClient.delete(`/admin/rooms/${id}`).then(() => {});
  },

  restoreRoom: (id: string): Promise<RoomDetailResponse> => {
    return apiClient.post<RoomDetailResponse>(`/admin/rooms/${id}/restore`).then((res) => res.data);
  },

  hardDeleteRoom: (id: string, type: "permanent" | "incorrect"): Promise<void> => {
    return apiClient.delete(`/admin/rooms/${id}/${type}`).then(() => {});
  },

  updateBedStatus: (id: string, status: BedStatus): Promise<BedResponse> => {
    return apiClient
      .patch<BedResponse>(`/admin/beds/${id}/status`, { status })
      .then((res) => res.data);
  },

  getAmenities: (): Promise<AmenityResponse[]> => {
    return apiClient.get<AmenityResponse[]>("/admin/amenities").then((res) => res.data);
  },

  onboard: (data: OnboardingRequest): Promise<OnboardingResponse> => {
    return apiClient.post<OnboardingResponse>("/admin/onboarding", data).then((res) => res.data);
  },
};