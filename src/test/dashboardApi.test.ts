import { describe, it, expect, vi, beforeEach } from "vitest";
import { dashboardApi } from "../services/api/dashboardApi.ts";
import { apiClient } from "../services/api/client.ts";
import type {
  DashboardStatisticsResponse,
  OccupancyReportResponse,
  RevenueReportResponse,
} from "../types/dashboard.ts";

vi.mock("../services/api/client.ts", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

const mockedGet = vi.mocked(apiClient.get);

describe("dashboardApi (aligned with KTX-55-56-58-59 /admin/reports/*)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getKpis", () => {
    it("aggregates /admin/reports/dashboard, /occupancy, and /revenue into DashboardKpisResponse", async () => {
      const stats: DashboardStatisticsResponse = {
        totalTenants: 171,
        activeTenants: 171,
        totalRooms: 50,
        occupiedRooms: 45,
        vacantRooms: 4,
        maintenanceRooms: 1,
        totalRevenueThisMonth: 250000000,
        totalOutstandingDebt: 15000000,
        openTickets: 4,
        overdueTickets: 1,
        violationsThisMonth: 2,
        occupancyRate: 85.5,
      };
      const occupancy: OccupancyReportResponse = {
        totalRooms: 50,
        totalBeds: 200,
        occupiedBeds: 171,
        vacantBeds: 24,
        maintenanceBeds: 5,
        overallOccupancyRate: 85.5,
        byFloor: [],
        byRoomType: [],
      };
      const revenue: RevenueReportResponse = {
        totalRevenue: 250000000,
        collectedRevenue: 210000000,
        outstandingDebt: 15000000,
        averageRevenuePerRoom: 5000000,
        byMonth: [],
        byStatus: [],
      };

      mockedGet
        .mockResolvedValueOnce({ data: stats })
        .mockResolvedValueOnce({ data: occupancy })
        .mockResolvedValueOnce({ data: revenue });

      const result = await dashboardApi.getKpis("2026-12");

      expect(mockedGet).toHaveBeenCalledWith("/admin/reports/dashboard");
      expect(mockedGet).toHaveBeenCalledWith("/admin/reports/occupancy", {
        params: { month: "2026-12" },
      });
      expect(mockedGet).toHaveBeenCalledWith("/admin/reports/revenue", {
        params: { fromMonth: "2026-12", toMonth: "2026-12" },
      });
      expect(result).toEqual({
        billingPeriod: "2026-12",
        occupancyRate: 85.5,
        occupiedBeds: 171,
        totalOperationalBeds: 200,
        expectedRevenue: 250000000,
        collectedRevenue: 210000000,
        overdueDebt: 15000000,
        openIncidentsCount: 4,
      });
    });

    it("propagates API errors from getKpis", async () => {
      mockedGet.mockRejectedValue(new Error("Network Error"));
      await expect(dashboardApi.getKpis("2026-12")).rejects.toThrow("Network Error");
    });
  });

  describe("getCharts", () => {
    it("fetches /admin/reports/occupancy and /admin/reports/revenue for 12 months", async () => {
      const occupancy: OccupancyReportResponse = {
        totalRooms: 50,
        totalBeds: 200,
        occupiedBeds: 171,
        vacantBeds: 24,
        maintenanceBeds: 5,
        overallOccupancyRate: 85.5,
        byFloor: [],
        byRoomType: [],
      };
      const revenue: RevenueReportResponse = {
        totalRevenue: 400000000,
        collectedRevenue: 350000000,
        outstandingDebt: 50000000,
        averageRevenuePerRoom: 8000000,
        byMonth: [
          { month: "2026-01", totalAmount: 65000000, collectedAmount: 60000000, outstandingAmount: 5000000, invoiceCount: 20 },
          { month: "2026-12", totalAmount: 85000000, collectedAmount: 80000000, outstandingAmount: 5000000, invoiceCount: 25 },
        ],
        byStatus: [],
      };

      mockedGet
        .mockResolvedValueOnce({ data: occupancy })
        .mockResolvedValueOnce({ data: revenue });

      const result = await dashboardApi.getCharts(2026);

      expect(mockedGet).toHaveBeenCalledWith("/admin/reports/occupancy", { params: undefined });
      expect(mockedGet).toHaveBeenCalledWith("/admin/reports/revenue", {
        params: { fromMonth: "2026-01", toMonth: "2026-12" },
      });
      expect(result.bedStatusSnapshot).toEqual({
        occupied: 171,
        available: 24,
        maintenance: 5,
      });
      expect(result.monthlyRevenue).toHaveLength(12);
      expect(result.monthlyRevenue[0]).toEqual({ month: 1, expected: 65000000, collected: 60000000 });
      expect(result.monthlyRevenue[1]).toEqual({ month: 2, expected: 0, collected: 0 });
      expect(result.monthlyRevenue[11]).toEqual({ month: 12, expected: 85000000, collected: 80000000 });
    });

    it("propagates API errors from getCharts", async () => {
      mockedGet.mockRejectedValue(new Error("Server Error"));
      await expect(dashboardApi.getCharts(2026)).rejects.toThrow("Server Error");
    });
  });

  describe("additional report endpoints", () => {
    it("fetches violation, ticket, tenant reports and exports blob", async () => {
      mockedGet
        .mockResolvedValueOnce({ data: { totalViolations: 3 } })
        .mockResolvedValueOnce({ data: { totalTickets: 5 } })
        .mockResolvedValueOnce({ data: { totalTenants: 10 } })
        .mockResolvedValueOnce({ data: new Blob(["ok"]) });

      expect(await dashboardApi.getViolationReport({ fromDate: "2026-01-01" })).toEqual({ totalViolations: 3 });
      expect(await dashboardApi.getTicketReport()).toEqual({ totalTickets: 5 });
      expect(await dashboardApi.getTenantReport()).toEqual({ totalTenants: 10 });
      const blob = await dashboardApi.exportReport({ type: "REVENUE", fromMonth: "2026-01" });
      expect(blob).toBeInstanceOf(Blob);
      expect(mockedGet).toHaveBeenCalledWith("/admin/reports/export", {
        params: { type: "REVENUE", fromMonth: "2026-01" },
        responseType: "blob",
      });
    });
  });
});
