import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "../services/api/client.ts";
import {
  calculateIncidentPartsTotal,
  incidentApi,
  type AssignIncidentRequest,
  type CompleteIncidentRequest,
  type CreateIncidentRequest,
  type IncidentTicket,
  type PaginatedIncidentResponse,
} from "../services/api/incidentApi.ts";

vi.mock("../services/api/client.ts", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockedApiClient = vi.mocked(apiClient, true);

describe("incidentApi (aligned with KTX-55-56-58-59)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getTenantIncidents calls GET /tenant/tickets with params", async () => {
    const response: PaginatedIncidentResponse<IncidentTicket> = {
      content: [],
      totalElements: 0,
      number: 0,
      size: 10,
    };
    mockedApiClient.get.mockResolvedValueOnce({ data: response } as never);

    const result = await incidentApi.getTenantIncidents({
      page: 0,
      size: 10,
      status: "UNASSIGNED",
    });

    expect(mockedApiClient.get).toHaveBeenCalledWith("/tenant/tickets", {
      params: { page: 0, size: 10, status: "UNASSIGNED" },
    });
    expect(result).toEqual(response);
  });

  it("createTenantIncident calls POST /tenant/tickets with multipart FormData", async () => {
    const payload: CreateIncidentRequest = {
      roomId: "room-1",
      title: "Mất điện phòng A101",
      description: "Aptomat bị nhảy liên tục",
      category: "ELECTRIC",
      priority: "URGENT",
    };
    const created: IncidentTicket = {
      id: "inc-1",
      ...payload,
      status: "UNASSIGNED",
      createdAt: "2026-12-10T08:00:00Z",
    };
    mockedApiClient.post.mockResolvedValueOnce({ data: created } as never);

    const result = await incidentApi.createTenantIncident(payload);

    expect(mockedApiClient.post).toHaveBeenCalledWith(
      "/tenant/tickets",
      expect.any(FormData),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    const sentFormData = mockedApiClient.post.mock.calls[0][1] as FormData;
    expect(sentFormData.get("roomId")).toBe("room-1");
    expect(sentFormData.get("title")).toBe("Mất điện phòng A101");
    expect(sentFormData.get("category")).toBe("ELECTRIC");
    expect(sentFormData.get("priority")).toBe("URGENT");
    expect(result).toEqual(created);
  });

  it("getAdminIncidents calls GET /admin/tickets with filters", async () => {
    const response: PaginatedIncidentResponse<IncidentTicket> = {
      content: [],
      totalElements: 0,
    };
    mockedApiClient.get.mockResolvedValueOnce({ data: response } as never);

    const result = await incidentApi.getAdminIncidents({
      page: 1,
      size: 20,
      status: "ASSIGNED",
      priority: "HIGH",
      category: "WATER",
    });

    expect(mockedApiClient.get).toHaveBeenCalledWith("/admin/tickets", {
      params: {
        page: 1,
        size: 20,
        status: "ASSIGNED",
        priority: "HIGH",
        category: "WATER",
      },
    });
    expect(result).toEqual(response);
  });

  it("assignIncident calls PATCH /admin/tickets/:id/assign with assigneeStaffId", async () => {
    const payload: AssignIncidentRequest = {
      assigneeStaffId: "tech-1",
    };
    const updated: IncidentTicket = {
      id: "inc-1",
      title: "Hỏng vòi nước",
      description: "Rò rỉ nước",
      category: "WATER",
      priority: "HIGH",
      status: "ASSIGNED",
      assigneeStaffId: "tech-1",
      createdAt: "2026-12-10T08:00:00Z",
    };
    mockedApiClient.patch.mockResolvedValueOnce({ data: updated } as never);

    const result = await incidentApi.assignIncident("inc-1", payload);

    expect(mockedApiClient.patch).toHaveBeenCalledWith(
      "/admin/tickets/inc-1/assign",
      { assigneeStaffId: "tech-1" },
    );
    expect(result).toEqual(updated);
  });

  it("getTechnicianIncidents calls GET /technician/incidents", async () => {
    const response: PaginatedIncidentResponse<IncidentTicket> = {
      content: [],
      totalElements: 0,
    };
    mockedApiClient.get.mockResolvedValueOnce({ data: response } as never);

    const result = await incidentApi.getTechnicianIncidents({ status: "ASSIGNED" });

    expect(mockedApiClient.get).toHaveBeenCalledWith("/technician/tickets", {
      params: { status: "ASSIGNED" },
    });
    expect(result).toEqual(response);
  });

  it("startIncident calls PATCH /technician/tickets/:id/start", async () => {
    const updated: IncidentTicket = {
      id: "inc-1",
      title: "Sửa ổ cắm",
      category: "ELECTRIC",
      priority: "NORMAL",
      status: "IN_PROGRESS",
      createdAt: "2026-12-10T08:00:00Z",
    };
    mockedApiClient.patch.mockResolvedValueOnce({ data: updated } as never);

    const result = await incidentApi.startIncident("inc-1", { note: "Đang kiểm tra" });

    expect(mockedApiClient.patch).toHaveBeenCalledWith(
      "/technician/tickets/inc-1/start",
      { note: "Đang kiểm tra" },
    );
    expect(result.status).toBe("IN_PROGRESS");
  });

  it("completeIncident computes totalPartsCost = 0 when parts empty and posts PATCH", async () => {
    const payload: CompleteIncidentRequest = {
      resolutionNote: "Đã siết lại khớp nối",
      parts: [],
    };
    mockedApiClient.patch.mockResolvedValueOnce({
      data: { id: "inc-1", status: "COMPLETED", totalPartsCost: 0 },
    } as never);

    const result = await incidentApi.completeIncident("inc-1", payload);

    expect(mockedApiClient.patch).toHaveBeenCalledWith(
      "/technician/tickets/inc-1/complete",
      { ...payload, resolutionNotes: payload.resolutionNote, parts: [], totalPartsCost: 0 },
    );
    expect(result.totalPartsCost).toBe(0);
  });

  it("calculateIncidentPartsTotal sums line totals and ignores negative quantities", () => {
    expect(calculateIncidentPartsTotal()).toBe(0);
    expect(calculateIncidentPartsTotal([])).toBe(0);
    expect(
      calculateIncidentPartsTotal([
        { name: "Ống PVC", quantity: 2, unitPrice: 15000 },
        { name: "Keo dán", quantity: 1, unitPrice: 20000 },
        { name: "Invalid", quantity: -3, unitPrice: 10000 },
      ]),
    ).toBe(50000);
  });
});
