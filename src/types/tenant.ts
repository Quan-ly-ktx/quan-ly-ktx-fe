import type { Gender } from "./common";

export type TenantStatus = "Đang thuê" | "Đang ở" | "Sắp hết hạn" | "Đã trả phòng";

export interface TenantRecord {
  id: string; // e.g. "T-1001"
  name: string;
  gender: Gender;
  cccd: string;
  phone: string;
  email: string;
  school: string;
  room: string;
  bed: string;
  start?: string;
  joinedDate?: string;
  end?: string;
  deposit?: number;
  status: TenantStatus;
}
