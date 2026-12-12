import type {
  NotificationEventType,
  TenantNotification as ApiTenantNotification,
} from "../types/notification.ts";
import type { TenantNotification as UiTenantNotification } from "../components/tenant/tenantConstants.tsx";

const TYPE_FROM_API: Record<NotificationEventType, UiTenantNotification["type"]> = {
  INVOICE_ISSUED: "billing",
  INVOICE_DUE: "billing",
  INVOICE_OVERDUE: "billing",
  PAYMENT_CONFIRMED: "billing",
  PAYMENT_PROOF_REJECTED: "billing",
  VIOLATION_CREATED: "violation",
  VEHICLE_REGISTRATION_REJECTED: "system",
  VEHICLE_CHANGE_APPROVED: "system",
  VEHICLE_CHANGE_REJECTED: "system",
  TICKET_CREATED: "maintenance",
  TICKET_ASSIGNED: "maintenance",
  TICKET_STATUS_UPDATED: "maintenance",
  TICKET_RESOLVED: "maintenance",
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toUiTenantNotification(dto: ApiTenantNotification): UiTenantNotification {
  return {
    id: dto.id,
    title: dto.title,
    body: dto.body,
    time: formatTime(dto.createdAt),
    read: dto.read,
    type: TYPE_FROM_API[dto.eventType] ?? "system",
  };
}
