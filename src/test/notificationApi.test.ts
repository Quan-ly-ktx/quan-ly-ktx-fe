import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiClient } from "../services/api/client.ts";
import { notificationApi } from "../services/api/notificationApi.ts";
import type {
  PaginatedResponse,
  TenantNotification,
} from "../types/notification.ts";

vi.mock("../services/api/client.ts", () => ({
  apiClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockedGet = vi.mocked(apiClient.get);
const mockedPatch = vi.mocked(apiClient.patch);

const sampleNotification: TenantNotification = {
  id: "notif-1",
  eventType: "INVOICE_ISSUED",
  title: "Hóa đơn tháng 12/2026",
  body: "Bạn có hóa đơn mới cần thanh toán trước ngày 15/12/2026.",
  read: false,
  readAt: null,
  createdAt: "2026-12-01T08:00:00Z",
};

describe("notificationApi (aligned with KTX-55-56-58-59)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getNotifications", () => {
    it("fetches paginated notifications without params", async () => {
      const payload: PaginatedResponse<TenantNotification> = {
        content: [sampleNotification],
        totalElements: 1,
        number: 0,
        size: 10,
        totalPages: 1,
      };
      mockedGet.mockResolvedValueOnce({ data: payload });

      const result = await notificationApi.getNotifications();

      expect(mockedGet).toHaveBeenCalledWith("/tenant/notifications", { params: undefined });
      expect(result).toEqual(payload);
    });

    it("forwards pagination and unreadOnly query params", async () => {
      const payload: PaginatedResponse<TenantNotification> = {
        content: [],
        totalElements: 0,
        number: 1,
        size: 20,
      };
      mockedGet.mockResolvedValueOnce({ data: payload });

      const params = { page: 1, size: 20, unreadOnly: true };
      const result = await notificationApi.getNotifications(params);

      expect(mockedGet).toHaveBeenCalledWith("/tenant/notifications", { params });
      expect(result.content).toEqual([]);
      expect(result.totalElements).toBe(0);
    });

    it("propagates network or HTTP errors", async () => {
      mockedGet.mockRejectedValueOnce(new Error("500 Internal Server Error"));

      await expect(notificationApi.getNotifications()).rejects.toThrow("500 Internal Server Error");
    });
  });

  describe("getUnreadCount", () => {
    it("normalizes numeric Long response from GET /tenant/notifications/unread-count", async () => {
      mockedGet.mockResolvedValueOnce({ data: 5 });

      const result = await notificationApi.getUnreadCount();

      expect(mockedGet).toHaveBeenCalledWith("/tenant/notifications/unread-count");
      expect(result).toEqual({ unreadCount: 5 });
    });

    it("handles zero and object unread count", async () => {
      mockedGet.mockResolvedValueOnce({ data: 0 });
      expect(await notificationApi.getUnreadCount()).toEqual({ unreadCount: 0 });

      mockedGet.mockResolvedValueOnce({ data: { unreadCount: 3 } });
      expect(await notificationApi.getUnreadCount()).toEqual({ unreadCount: 3 });
    });
  });

  describe("markAsRead & markAllAsRead", () => {
    it("marks a single notification as read via PATCH", async () => {
      mockedPatch.mockResolvedValueOnce({ data: {} });

      await notificationApi.markAsRead("notif-1");

      expect(mockedPatch).toHaveBeenCalledWith("/tenant/notifications/notif-1/read");
    });

    it("marks all notifications as read via PATCH", async () => {
      mockedPatch.mockResolvedValueOnce({ data: {} });

      await notificationApi.markAllAsRead();

      expect(mockedPatch).toHaveBeenCalledWith("/tenant/notifications/read-all");
    });

    it("propagates error when notification is not found", async () => {
      mockedPatch.mockRejectedValueOnce(new Error("404 Not Found"));

      await expect(notificationApi.markAsRead("missing-id")).rejects.toThrow("404 Not Found");
    });
  });
});
