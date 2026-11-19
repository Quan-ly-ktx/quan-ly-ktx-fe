export type VehicleStatus = "ACTIVE" | "PENDING" | "REJECTED" | "REVOKED";

export interface TenantVehicle {
  id: string; // e.g. "VEH-001"
  tenantId: string;
  tenantName: string;
  room: string;
  plate: string;
  brand: string;
  type: string;
  cardCode?: string; // Physical card code e.g. "TX-1042"
  status: VehicleStatus;
  registeredAt: string;
  rejectReason?: string;
}

export interface VehicleChangeRequest {
  id: string;
  tenantId: string;
  tenantName: string;
  room: string;
  oldVehicleId: string;
  oldPlate: string;
  cardCode: string;
  newVehicle: {
    plate: string;
    brand: string;
    type: string;
  };
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}
