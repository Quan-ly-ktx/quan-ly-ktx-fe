import type {
  CreateViolationRequest,
  UpdateViolationRequest,
  ViolationLevel,
  ViolationRecord as ViolationApiRecord,
  ViolationType,
} from "../types/violation.ts";
import type { PersonalViolation } from "../components/tenant/tenantConstants.tsx";

export type AdminViolationView = {
  id: string;
  violationCode?: string;
  tenantId: string;
  tenantName: string;
  tenantCode?: string;
  tenantPhone?: string;
  tenantIdCard?: string;
  issuedByStaffName?: string;
  occurredOn?: string;
  type: string;
  level: "Nhắc nhở" | "Cảnh cáo" | "Phạt tiền";
  fine?: number;
  note: string;
  date: string;
  createdAt: string;
};

const TYPE_TO_API: Record<string, ViolationType> = {
  "Về muộn": "LATE_RETURN",
  "Gây ồn": "NOISE",
  "Vệ sinh": "HYGIENE",
  "Khách ngoài": "OUTSIDER",
  "Hút thuốc / cháy nổ": "SMOKING_FIRE",
  "Khác": "OTHER",
};

const TYPE_FROM_API: Record<ViolationType, PersonalViolation["type"]> = {
  LATE_RETURN: "Về muộn",
  NOISE: "Gây ồn",
  HYGIENE: "Vệ sinh",
  OUTSIDER: "Khách ngoài",
  SMOKING_FIRE: "Hút thuốc / cháy nổ",
  OTHER: "Khác",
};

const LEVEL_TO_API: Record<string, ViolationLevel> = {
  "Nhắc nhở": "REMINDER",
  "Cảnh cáo": "WARNING",
  "Phạt tiền": "FINE",
};

const LEVEL_FROM_API: Record<ViolationLevel, "Nhắc nhở" | "Cảnh cáo" | "Phạt tiền"> = {
  REMINDER: "Nhắc nhở",
  WARNING: "Cảnh cáo",
  FINE: "Phạt tiền",
};

function formatDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export function toApiViolationType(label: string): ViolationType {
  return TYPE_TO_API[label] ?? "OTHER";
}

export function toApiViolationLevel(label: string): ViolationLevel {
  return LEVEL_TO_API[label] ?? "REMINDER";
}

export function toAdminViolationView(dto: ViolationApiRecord): AdminViolationView {
  const apiType = dto.violationType ?? dto.type ?? "OTHER";
  const apiLevel = dto.level ?? dto.action ?? "REMINDER";
  const rawOccurredOn = (dto.occurredOn ?? dto.occurredAt ?? "").slice(0, 10);
  return {
    id: dto.id,
    violationCode: dto.violationCode || undefined,
    tenantId: dto.tenantId ?? "",
    tenantName: dto.tenantName ?? dto.tenantCode ?? dto.tenantId ?? "",
    tenantCode: dto.tenantCode || undefined,
    tenantPhone: dto.tenantPhone || undefined,
    tenantIdCard: dto.tenantIdCard || undefined,
    issuedByStaffName: dto.issuedByStaffName || undefined,
    occurredOn: /^\d{4}-\d{2}-\d{2}$/.test(rawOccurredOn) ? rawOccurredOn : undefined,
    type: TYPE_FROM_API[apiType] ?? "Khác",
    level: LEVEL_FROM_API[apiLevel] ?? "Nhắc nhở",
    fine: dto.fineAmount,
    note: dto.note ?? dto.description ?? "",
    date: formatDate(dto.occurredOn ?? dto.occurredAt),
    createdAt: formatDate(dto.createdAt),
  };
}

export function toPersonalViolation(dto: ViolationApiRecord): PersonalViolation {
  const apiType = dto.violationType ?? dto.type ?? "OTHER";
  const apiLevel = dto.level ?? dto.action ?? "REMINDER";
  return {
    id: dto.id,
    tenantId: dto.tenantId ?? "",
    type: TYPE_FROM_API[apiType] ?? "Khác",
    level: LEVEL_FROM_API[apiLevel] ?? "Nhắc nhở",
    fine: dto.fineAmount,
    note: dto.note ?? dto.description ?? "",
    date: formatDate(dto.occurredOn ?? dto.occurredAt),
    createdAt: formatDate(dto.createdAt),
  };
}

export function toCreateViolationRequest(input: {
  tenantId: string;
  issuedByStaffId: string;
  occurredOn: string;
  type: string;
  level: string;
  fine?: number;
  note: string;
}): CreateViolationRequest {
  const level = toApiViolationLevel(input.level);
  return {
    tenantId: input.tenantId,
    issuedByStaffId: input.issuedByStaffId,
    occurredOn: input.occurredOn.slice(0, 10),
    violationType: toApiViolationType(input.type),
    level,
    fineAmount: level === "FINE" ? input.fine : undefined,
    note: input.note,
  };
}

export function toUpdateViolationRequest(input: {
  occurredOn?: string;
  type?: string;
  level?: string;
  fine?: number;
  note?: string;
}): UpdateViolationRequest {
  const level = input.level ? toApiViolationLevel(input.level) : undefined;
  return {
    occurredOn: input.occurredOn ? input.occurredOn.slice(0, 10) : undefined,
    violationType: input.type ? toApiViolationType(input.type) : undefined,
    level,
    fineAmount: level === "FINE" ? input.fine : undefined,
    note: input.note,
  };
}
