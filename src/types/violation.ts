export type ViolationType =
  | "LATE_RETURN"
  | "NOISE"
  | "HYGIENE"
  | "OUTSIDER"
  | "SMOKING_FIRE"
  | "OTHER";

export type ViolationLevel = "REMINDER" | "WARNING" | "FINE";
export type ViolationAction = ViolationLevel;

export interface ViolationRecord {
  id: string;
  violationCode?: string;
  tenantId?: string;
  tenantName?: string;
  tenantCode?: string;
  tenantPhone?: string;
  tenantIdCard?: string;
  issuedByStaffId?: string;
  issuedByStaffName?: string;
  issuedByStaffPhone?: string;
  occurredOn?: string;
  occurredAt?: string;
  violationType?: ViolationType;
  type?: ViolationType;
  level?: ViolationLevel;
  action?: ViolationLevel;
  fineAmount?: number;
  note?: string;
  description?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  content?: T[];
  items?: T[];
  totalElements?: number;
  total?: number;
  page?: number;
  number?: number;
  size?: number;
  totalPages?: number;
}

export interface GetAdminViolationsParams {
  page?: number;
  size?: number;
  tenantId?: string;
  violationType?: ViolationType;
  level?: ViolationLevel;
  fromDate?: string;
  toDate?: string;
  search?: string;
}

export interface GetTenantViolationsParams {
  page?: number;
  size?: number;
}

export interface CreateViolationRequest {
  tenantId: string;
  issuedByStaffId: string;
  occurredOn: string;
  violationType: ViolationType;
  level: ViolationLevel;
  fineAmount?: number;
  note?: string;
}

export interface UpdateViolationRequest {
  occurredOn?: string;
  violationType?: ViolationType;
  level?: ViolationLevel;
  fineAmount?: number;
  note?: string;
}
