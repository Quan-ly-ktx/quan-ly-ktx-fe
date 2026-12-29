import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { roomApi } from "./roomApi.ts";
import type { RoomRecord, BedStatus, RoomType, RoomGender } from "../../types/room.ts";
import type { TenantRecord } from "../../types/tenant.ts";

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

type AmenityPayload = { amenityId: string; quantity: number };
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
  contract: any;
  account: { username: string; email: string; phone: string; initialPassword: string };
};

type RoomDetailResponse = RoomSummaryResponse & {
  beds: BedResponse[];
};

// Room matrix
export function useRoomMatrix(params?: { floor?: number; genderPolicy?: RoomGender; search?: string }, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["room-matrix", params],
    queryFn: () => roomApi.getRoomMatrix(params),
    enabled: options?.enabled ?? true,
  });
}

// Room CRUD
export function useRooms(params?: { floor?: number; gender?: RoomGender; search?: string }) {
  return useQuery({
    queryKey: ["rooms", params],
    queryFn: () => roomApi.getRooms(params),
  });
}

export function useArchivedRooms(params?: { floor?: number; gender?: RoomGender; search?: string }) {
  return useQuery({
    queryKey: ["archived-rooms", params],
    queryFn: () => roomApi.getArchivedRooms(params),
  });
}

export function useRoom(id: string) {
  return useQuery({
    queryKey: ["room", id],
    queryFn: () => roomApi.getRoom(id),
    enabled: !!id,
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation<RoomRecord, Error, {
    roomNumber: string;
    floor: number;
    roomType: RoomType;
    genderPolicy: RoomGender;
    basePrice: number;
    amenities?: AmenityPayload[];
  }>({
    mutationFn: (data) => roomApi.createRoom(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
      queryClient.invalidateQueries({ queryKey: ["archived-rooms"] });
    },
  });
}

export function useUpdateRoom(id: string) {
  const queryClient = useQueryClient();

  return useMutation<RoomRecord, Error, Partial<{
    roomNumber: string;
    genderPolicy: RoomGender;
    basePrice: number;
    amenities: AmenityPayload[];
  }>>({
    mutationFn: (data) => roomApi.updateRoom(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
      queryClient.invalidateQueries({ queryKey: ["archived-rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room", id] });
    },
  });
}

export function useArchiveRoom() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => roomApi.archiveRoom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
    },
  });
}

export function useRestoreRoom() {
  const queryClient = useQueryClient();

  return useMutation<RoomRecord, Error, string>({
    mutationFn: (id) => roomApi.restoreRoom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
      queryClient.invalidateQueries({ queryKey: ["archived-rooms"] });
    },
  });
}

export function useHardDeleteRoom() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { id: string; type: "permanent" | "incorrect" }>({
    mutationFn: ({ id, type }) => roomApi.hardDeleteRoom(id, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["archived-rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
    },
  });
}

// Bed status
export function useUpdateBedStatus() {
  const queryClient = useQueryClient();

  return useMutation<BedResponse, Error, { id: string; status: BedStatus }>({
    mutationFn: ({ id, status }) => roomApi.updateBedStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
      queryClient.invalidateQueries({ queryKey: ["archived-rooms"] });
    },
  });
}

// Amenities
export function useAmenities() {
  return useQuery({
    queryKey: ["amenities"],
    queryFn: () => roomApi.getAmenities(),
  });
}

// Onboarding
export function useOnboard() {
  const queryClient = useQueryClient();

  return useMutation<OnboardingResponse, Error, OnboardingRequest>({
    mutationFn: (data) => roomApi.onboard(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-matrix"] });
      queryClient.invalidateQueries({ queryKey: ["admin-contracts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoice-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
    },
  });
}