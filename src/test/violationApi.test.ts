import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "../services/api/client.ts";
import { violationApi } from "../services/api/violationApi.ts";
import type {
  CreateViolationRequest,
  PaginatedResponse,
  ViolationRecord,
} from "../types/violation.ts";

vi.mock("../services/api/client.ts", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedDelete = vi.mocked(apiClient.delete);

describe("violationApi (aligned with KTX-55-56-58-59)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAdminViolations", () => {
    it("calls GET /admin/violations without params and returns paginated records", async () => {
      const response: PaginatedResponse<ViolationRecord> = {
        content: [
          {
            id: "v-1",
            violationCode: "VP-001",
            tenantId: "t-1",
            tenantName: "Nguyen Van A",
            occurredOn: "2026-12-01",
            violationType: "LATE_RETURN",
            level: "REMINDER",
            note: "Returned after 23:00 curfew",
            createdAt: "2026-12-01T23:30:00Z",
          },
        ],
        totalElements: 1,
        number: 0,
        size: 10,
      };
      mockedGet.mockResolvedValueOnce({ data: response } as never);

      const result = await violationApi.getAdminViolations();

      expect(mockedGet).toHaveBeenCalledWith("/admin/violations", {
        params: undefined,
      });
      expect(result).toEqual(response);
    });

    it("passes filter params to GET /admin/violations", async () => {
      const emptyResponse: PaginatedResponse<ViolationRecord> = {
        content: [],
        totalElements: 0,
      };
      mockedGet.mockResolvedValueOnce({ data: emptyResponse } as never);

      const params = {
        page: 1,
        size: 20,
        tenantId: "t-99",
        violationType: "SMOKING_FIRE" as const,
        level: "FINE" as const,
      };
      const result = await violationApi.getAdminViolations(params);

      expect(mockedGet).toHaveBeenCalledWith("/admin/violations", { params });
      expect(result.content).toEqual([]);
      expect(result.totalElements).toBe(0);
    });
  });

  describe("createViolation", () => {
    it("posts FINE violation with fineAmount to POST /admin/violations", async () => {
      const payload: CreateViolationRequest = {
        tenantId: "t-1",
        issuedByStaffId: "staff-1",
        occurredOn: "2026-12-02",
        violationType: "SMOKING_FIRE",
        level: "FINE",
        fineAmount: 500000,
        note: "Hút thuốc trong phòng A101",
      };
      const created: ViolationRecord = {
        id: "v-2",
        ...payload,
        createdAt: "2026-12-02T14:00:00Z",
      };
      mockedPost.mockResolvedValueOnce({ data: created } as never);

      const result = await violationApi.createViolation(payload);

      expect(mockedPost).toHaveBeenCalledWith("/admin/violations", payload);
      expect(result).toEqual(created);
    });

    it("strips fineAmount when level is REMINDER", async () => {
      const payload: CreateViolationRequest = {
        tenantId: "t-2",
        issuedByStaffId: "staff-1",
        occurredOn: "2026-12-02",
        violationType: "NOISE",
        level: "REMINDER",
        fineAmount: 100000,
        note: "Gây ồn sau 22h",
      };
      mockedPost.mockResolvedValueOnce({ data: { id: "v-3" } } as never);

      await violationApi.createViolation(payload);

      expect(mockedPost).toHaveBeenCalledWith("/admin/violations", {
        tenantId: "t-2",
        issuedByStaffId: "staff-1",
        occurredOn: "2026-12-02",
        violationType: "NOISE",
        level: "REMINDER",
        note: "Gây ồn sau 22h",
      });
    });
  });

  describe("deleteViolation & getTenantViolations", () => {
    it("deletes violation via DELETE /admin/violations/:id", async () => {
      mockedDelete.mockResolvedValueOnce({ data: {} } as never);
      await violationApi.deleteViolation("v-1");
      expect(mockedDelete).toHaveBeenCalledWith("/admin/violations/v-1");
    });

    it("fetches tenant violations via GET /tenant/violations", async () => {
      mockedGet.mockResolvedValueOnce({ data: { content: [], totalElements: 0 } } as never);
      const res = await violationApi.getTenantViolations({ page: 0, size: 10 });
      expect(mockedGet).toHaveBeenCalledWith("/tenant/violations", {
        params: { page: 0, size: 10 },
      });
      expect(res.content).toEqual([]);
    });

    it("propagates errors", async () => {
      mockedPost.mockRejectedValueOnce(new Error("403 Forbidden"));
      await expect(
        violationApi.createViolation({
          tenantId: "t-1",
          issuedByStaffId: "staff-1",
          occurredOn: "2026-12-02",
          violationType: "OTHER",
          level: "WARNING",
        }),
      ).rejects.toThrow("403 Forbidden");
    });
  });
});
