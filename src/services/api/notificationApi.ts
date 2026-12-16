import { apiClient } from "./client.ts";
import type {
  NotificationQueryParams,
  PaginatedResponse,
  TenantNotification,
  UnreadCountResponse,
} from "../../types/notification.ts";

export const notificationApi = {
  getNotifications: (
    params?: NotificationQueryParams,
  ): Promise<PaginatedResponse<TenantNotification>> => {
    return apiClient
      .get<PaginatedResponse<TenantNotification>>("/tenant/notifications", { params })
      .then((res) => res.data);
  },

  getNotificationById: (id: string): Promise<TenantNotification> => {
    return apiClient
      .get<TenantNotification>(`/tenant/notifications/${encodeURIComponent(id)}`)
      .then((res) => res.data);
  },

  getUnreadCount: (): Promise<UnreadCountResponse> => {
    return apiClient
      .get<number | UnreadCountResponse>("/tenant/notifications/unread-count")
      .then((res) =>
        typeof res.data === "number" ? { unreadCount: res.data } : res.data,
      );
  },

  markAsRead: (id: string): Promise<void> => {
    return apiClient
      .patch(`/tenant/notifications/${encodeURIComponent(id)}/read`)
      .then(() => undefined);
  },

  markAllAsRead: (): Promise<void> => {
    return apiClient
      .patch("/tenant/notifications/read-all")
      .then(() => undefined);
  },
};
