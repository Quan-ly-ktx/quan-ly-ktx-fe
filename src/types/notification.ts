export type NotificationEventType =
  | "INVOICE_ISSUED"
  | "INVOICE_DUE"
  | "INVOICE_OVERDUE"
  | "PAYMENT_CONFIRMED"
  | "PAYMENT_PROOF_REJECTED"
  | "VIOLATION_CREATED"
  | "VEHICLE_REGISTRATION_REJECTED"
  | "VEHICLE_CHANGE_APPROVED"
  | "VEHICLE_CHANGE_REJECTED"
  | "TICKET_CREATED"
  | "TICKET_ASSIGNED"
  | "TICKET_STATUS_UPDATED"
  | "TICKET_RESOLVED";

export type NotificationType = NotificationEventType;

export interface TenantNotification {
  id: string;
  eventType: NotificationEventType;
  title: string;
  body: string;
  read: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationQueryParams {
  page?: number;
  size?: number;
  unreadOnly?: boolean;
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

export interface UnreadCountResponse {
  unreadCount: number;
}
