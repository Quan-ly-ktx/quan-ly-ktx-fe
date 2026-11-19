import type { Gender } from "./common";

export type BedStatus = "Trống sẵn sàng" | "Đang ở" | "Đang bảo dưỡng" | "Bảo trì";

export interface BedSlot {
  id: string; // e.g. "G01", "G02"
  label: string; // e.g. "Giường 1", "Giường 2"
  status: BedStatus;
  tenantId?: string;
  tenantName?: string;
}

export interface RoomRecord {
  id: string;
  code: string;
  floor: number;
  gender: Gender;
  capacity: number;
  basePrice: number;
  pricePerBed?: number;
  block?: string;
  roomType?: string;
  amenities: string[];
  slots: BedSlot[];
  status: "active" | "archived";
}
