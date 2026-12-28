import type {
  CreateIncidentRequest,
  IncidentCategory,
  IncidentPriority,
  IncidentStatus,
  IncidentTicket,
} from "../services/api/incidentApi.ts";
import type { Priority, Ticket, TicketStatus } from "../types/incident.ts";

const CATEGORY_TO_API: Record<string, IncidentCategory> = {
  "Điện": "ELECTRIC",
  "Nước": "WATER",
  Internet: "INTERNET",
  "Nội thất": "FURNITURE",
  "Tiện ích": "AMENITY",
  "Khác": "OTHER",
};

const CATEGORY_FROM_API: Record<IncidentCategory, string> = {
  ELECTRIC: "Điện",
  WATER: "Nước",
  INTERNET: "Internet",
  FURNITURE: "Nội thất",
  AMENITY: "Tiện ích",
  OTHER: "Khác",
};

const PRIORITY_TO_API: Record<Priority, IncidentPriority> = {
  "Khẩn cấp": "URGENT",
  Cao: "HIGH",
  "Bình thường": "NORMAL",
};

const PRIORITY_FROM_API: Record<IncidentPriority, Priority> = {
  URGENT: "Khẩn cấp",
  HIGH: "Cao",
  NORMAL: "Bình thường",
};

const STATUS_FROM_API: Record<IncidentStatus, TicketStatus> = {
  UNASSIGNED: "Chưa phân công",
  ASSIGNED: "Mới giao",
  IN_PROGRESS: "Đang xử lý",
  COMPLETED: "Hoàn thành",
};

function formatShortDate(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function toApiIncidentCategory(label: string): IncidentCategory {
  return CATEGORY_TO_API[label] ?? "OTHER";
}

export function toApiIncidentPriority(priority: Priority): IncidentPriority {
  return PRIORITY_TO_API[priority] ?? "NORMAL";
}

export function isDirectImageUrl(src?: string): boolean {
  return Boolean(src && /^(https?:\/\/|data:|blob:)/i.test(src.trim()));
}

export function toUiTicket(dto: IncidentTicket): Ticket {
  const parts = (dto.parts ?? []).map((p) => ({
    name: p.name,
    quantity: p.quantity,
    unitCost: p.unitPrice,
  }));
  const firstScene = dto.reportImageUrl ?? dto.reportImageFileKey ?? dto.attachments?.[0];
  const firstCompletion =
    dto.resolutionImageUrl ?? dto.resolutionImageFileKey ?? dto.completionImages?.[0];

  return {
    id: dto.id,
    ticketCode: dto.ticketCode || undefined,
    reporterTenantId: dto.reporterTenantId ?? dto.tenantId ?? "",
    roomId: dto.roomId ?? "",
    bedId: dto.bedId ?? undefined,
    assigneeStaffId: dto.assigneeStaffId ?? dto.technicianId ?? undefined,
    scenePhoto: firstScene ?? undefined,
    completionPhoto: firstCompletion ?? undefined,
    completedAt: dto.resolvedAt ?? dto.completedAt ?? undefined,
    parts,
    room: dto.roomNumber ?? dto.roomCode ?? dto.roomId ?? "",
    title: dto.title,
    description: dto.description ?? "",
    category: CATEGORY_FROM_API[dto.category] ?? "Khác",
    priority: PRIORITY_FROM_API[dto.priority] ?? "Bình thường",
    bed: dto.bedCode ?? undefined,
    status: STATUS_FROM_API[dto.status] ?? "Chưa phân công",
    reporter: dto.reporterName ?? dto.tenantName ?? dto.reporterTenantId ?? dto.tenantId ?? "",
    phone: dto.reporterPhone ?? dto.tenantPhone ?? "",
    createdAt: formatShortDate(dto.createdAt),
    deadline: formatShortDate(dto.deadlineAt ?? dto.dueDate),
    hasPhoto: Boolean(firstScene || firstCompletion),
    assignee: dto.assigneeName ?? dto.technicianName ?? undefined,
    resolution: dto.resolutionNotes ?? dto.resolutionNote ?? undefined,
    cost: dto.totalPartsCost ?? 0,
  };
}

export function toCreateIncidentRequest(
  ticket: Ticket & { reportImageFile?: File },
): CreateIncidentRequest {
  const safeFileKey =
    ticket.scenePhoto && !ticket.scenePhoto.startsWith("data:")
      ? ticket.scenePhoto
      : undefined;
  return {
    roomId: ticket.roomId || undefined,
    bedId: ticket.bedId || undefined,
    reporterTenantId: ticket.reporterTenantId || undefined,
    assigneeStaffId: ticket.assigneeStaffId || undefined,
    category: toApiIncidentCategory(ticket.category),
    title: ticket.title,
    description: ticket.description,
    priority: toApiIncidentPriority(ticket.priority),
    suggestedPriority: toApiIncidentPriority(ticket.priority),
    reportImage: ticket.reportImageFile,
    reportImageFileKey: safeFileKey,
    attachments: safeFileKey ? [safeFileKey] : undefined,
  };
}
