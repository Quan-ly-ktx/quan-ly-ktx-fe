import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "./notificationApi.ts";
import type { NotificationQueryParams } from "../../types/notification.ts";

export function useTenantNotifications(params?: NotificationQueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-notifications", params],
    queryFn: () => notificationApi.getNotifications(params),
    enabled: options?.enabled ?? true,
  });
}

export function useUnreadNotificationCount(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-notifications-unread-count"],
    queryFn: () => notificationApi.getUnreadCount(),
    enabled: options?.enabled ?? true,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-notifications-unread-count"] });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-notifications-unread-count"] });
    },
  });
}
