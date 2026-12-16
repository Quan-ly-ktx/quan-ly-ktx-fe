import { apiClient, unwrapList, unwrapSingle } from "./client.ts";
import type { RoomRecord, BedStatus, RoomType, RoomGender } from "../../types/room.ts";
import type { TenantRecord, ContractRecord } from "../../types/tenant.ts";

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

function mapRoomType(val: unknown, totalBeds?: number): RoomType {
  const s = String(val ?? "").toUpperCase();
  if (s === "FOUR_BEDS" || s === "FOUR_BED" || s === "4 GIƯỜNG" || totalBeds === 4) return "4 giường";
  if (s === "EIGHT_BEDS" || s === "EIGHT_BED" || s === "8 GIƯỜNG" || totalBeds === 8) return "8 giường";
  return "6 giường";
}

function toApiRoomType(val: RoomType | string): "FOUR_BEDS" | "SIX_BEDS" | "EIGHT_BEDS" {
  const s = String(val).toUpperCase();
  if (s === "FOUR_BEDS" || s === "FOUR_BED" || s === "4 GIƯỜNG") return "FOUR_BEDS";
  if (s === "EIGHT_BEDS" || s === "EIGHT_BED" || s === "8 GIƯỜNG") return "EIGHT_BEDS";
  return "SIX_BEDS";
}

function mapRoomGender(val: unknown): RoomGender {
  const s = String(val ?? "").toUpperCase();
  if (s === "FEMALE" || s === "NỮ" || s === "NU") return "Nữ";
  return "Nam";
}

function toApiGenderPolicy(val: RoomGender | string): "MALE" | "FEMALE" {
  const s = String(val).toUpperCase();
  if (s === "FEMALE" || s === "NỮ" || s === "NU") return "FEMALE";
  return "MALE";
}

function mapRoomRecord(raw: Record<string, unknown>): RoomRecord {
  const total = Number(raw.total ?? raw.totalBeds ?? 6);
  const beds = Array.isArray(raw.beds) ? (raw.beds as Record<string, unknown>[]) : [];
  const bedOverrides: RoomRecord["bedOverrides"] =
    (raw.bedOverrides as RoomRecord["bedOverrides"]) ??
    (beds.length > 0
      ? Object.fromEntries(
          beds.map((b) => [
            String(b.bedCode ?? ""),
            {
              id: String(b.id ?? ""),
              roomId: String(b.roomId ?? raw.id ?? ""),
              status: (String(b.status ?? "AVAILABLE").toUpperCase() as BedStatus),
            },
          ]),
        )
      : undefined);

  return {
    id: String(raw.id ?? ""),
    code: String(raw.code ?? raw.roomNumber ?? ""),
    floor: Number(raw.floor ?? 1),
    type: mapRoomType(raw.type ?? raw.roomType, total),
    gender: mapRoomGender(raw.gender ?? raw.genderPolicy),
    total,
    basePrice: Number(raw.basePrice ?? 0),
    amenities: Array.isArray(raw.amenities)
      ? (raw.amenities as { name?: string; amenityName?: string; quantity?: number }[]).map((a) => ({
          name: String(a.name ?? a.amenityName ?? ""),
          quantity: Number(a.quantity ?? 1),
        }))
      : [],
    bedOverrides,
    deletedAt: raw.deletedAt != null ? String(raw.deletedAt) : null,
  };
}

export const roomApi = {
  getRoomMatrix: (params?: { floor?: number; genderPolicy?: RoomGender; search?: string }): Promise<RoomRecord[]> => {
    const query = params
      ? {
          ...params,
          genderPolicy: params.genderPolicy ? toApiGenderPolicy(params.genderPolicy) : undefined,
        }
      : undefined;
    return apiClient
      .get("/admin/rooms/matrix", { params: query })
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapRoomRecord));
  },

  getRooms: (params?: { floor?: number; gender?: RoomGender; search?: string }): Promise<RoomSummaryResponse[]> => {
    const query = params
      ? {
          ...params,
          gender: params.gender ? toApiGenderPolicy(params.gender) : undefined,
        }
      : undefined;
    return apiClient
      .get("/admin/rooms", { params: query })
      .then((res) => unwrapList<RoomSummaryResponse>(res.data));
  },

  getArchivedRooms: (params?: { floor?: number; gender?: RoomGender; search?: string }): Promise<RoomRecord[]> => {
    const query = params
      ? {
          ...params,
          gender: params.gender ? toApiGenderPolicy(params.gender) : undefined,
        }
      : undefined;
    return apiClient
      .get("/admin/rooms/archived", { params: query })
      .then((res) => unwrapList<Record<string, unknown>>(res.data).map(mapRoomRecord));
  },

  getRoom: (id: string): Promise<RoomRecord> => {
    return apiClient
      .get(`/admin/rooms/${id}`)
      .then((res) => mapRoomRecord(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  createRoom: (data: {
    roomNumber: string;
    floor: number;
    roomType: RoomType;
    genderPolicy: RoomGender;
    basePrice: number;
    amenities?: AmenityPayload[];
  }): Promise<RoomRecord> => {
    return apiClient
      .post("/admin/rooms", {
        ...data,
        roomType: toApiRoomType(data.roomType),
        genderPolicy: toApiGenderPolicy(data.genderPolicy),
      })
      .then((res) => mapRoomRecord(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  updateRoom: (id: string, data: Partial<{
    roomNumber: string;
    genderPolicy: RoomGender;
    basePrice: number;
    amenities: AmenityPayload[];
  }>): Promise<RoomRecord> => {
    return apiClient
      .put(`/admin/rooms/${id}`, {
        ...data,
        genderPolicy: data.genderPolicy ? toApiGenderPolicy(data.genderPolicy) : undefined,
      })
      .then((res) => mapRoomRecord(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  archiveRoom: (id: string): Promise<void> => {
    return apiClient.delete(`/admin/rooms/${id}`).then(() => {});
  },

  restoreRoom: (id: string): Promise<RoomRecord> => {
    return apiClient
      .post(`/admin/rooms/${id}/restore`)
      .then((res) => mapRoomRecord(unwrapSingle<Record<string, unknown>>(res.data)));
  },

  hardDeleteRoom: (id: string, type: "permanent" | "incorrect"): Promise<void> => {
    return apiClient.delete(`/admin/rooms/${id}/${type}`).then(() => {});
  },

  updateBedStatus: (id: string, status: BedStatus): Promise<BedResponse> => {
    return apiClient
      .patch(`/admin/beds/${id}/status`, { status })
      .then((res) => unwrapSingle<BedResponse>(res.data));
  },

  getAmenities: (): Promise<AmenityResponse[]> => {
    return apiClient
      .get("/admin/amenities")
      .then((res) => unwrapList<AmenityResponse>(res.data));
  },

  onboard: (data: OnboardingRequest): Promise<OnboardingResponse> => {
    return apiClient
      .post("/admin/onboarding", {
        ...data,
        gender: toApiGenderPolicy(data.gender),
      })
      .then((res) => unwrapSingle<OnboardingResponse>(res.data));
  },
};
