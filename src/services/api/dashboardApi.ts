import { apiClient } from "./client.ts";
import type {
  DashboardChartsResponse,
  DashboardKpisResponse,
  DashboardStatisticsResponse,
  OccupancyReportResponse,
  ReportType,
  RevenueReportResponse,
  TenantReportResponse,
  TicketReportResponse,
  ViolationReportResponse,
} from "../../types/dashboard.ts";

function emptyYearMonths() {
  return Array.from({ length: 12 }, (_, idx) => idx + 1);
}

export const dashboardApi = {
  getStatistics: (): Promise<DashboardStatisticsResponse> => {
    return apiClient
      .get<DashboardStatisticsResponse>("/admin/reports/dashboard")
      .then((res) => res.data);
  },

  getOccupancyReport: (params?: {
    floor?: number;
    month?: string;
  }): Promise<OccupancyReportResponse> => {
    return apiClient
      .get<OccupancyReportResponse>("/admin/reports/occupancy", { params })
      .then((res) => res.data);
  },

  getRevenueReport: (params?: {
    fromMonth?: string;
    toMonth?: string;
  }): Promise<RevenueReportResponse> => {
    return apiClient
      .get<RevenueReportResponse>("/admin/reports/revenue", { params })
      .then((res) => res.data);
  },

  getViolationReport: (params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<ViolationReportResponse> => {
    return apiClient
      .get<ViolationReportResponse>("/admin/reports/violations", { params })
      .then((res) => res.data);
  },

  getTicketReport: (params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<TicketReportResponse> => {
    return apiClient
      .get<TicketReportResponse>("/admin/reports/tickets", { params })
      .then((res) => res.data);
  },

  getTenantReport: (): Promise<TenantReportResponse> => {
    return apiClient
      .get<TenantReportResponse>("/admin/reports/tenants")
      .then((res) => res.data);
  },

  exportReport: (params: {
    type: ReportType;
    fromMonth?: string;
    toMonth?: string;
    fromDate?: string;
    toDate?: string;
  }): Promise<Blob> => {
    return apiClient
      .get<Blob>("/admin/reports/export", { params, responseType: "blob" })
      .then((res) => res.data);
  },

  getKpis: async (billingPeriod: string): Promise<DashboardKpisResponse> => {
    const [stats, occupancy, revenue] = await Promise.all([
      dashboardApi.getStatistics(),
      dashboardApi.getOccupancyReport({ month: billingPeriod || undefined }),
      dashboardApi.getRevenueReport(
        billingPeriod ? { fromMonth: billingPeriod, toMonth: billingPeriod } : undefined,
      ),
    ]);

    return {
      billingPeriod,
      occupancyRate: occupancy.overallOccupancyRate ?? stats.occupancyRate ?? 0,
      occupiedBeds: occupancy.occupiedBeds ?? 0,
      totalOperationalBeds: occupancy.totalBeds ?? 0,
      expectedRevenue: revenue.totalRevenue ?? stats.totalRevenueThisMonth ?? 0,
      collectedRevenue: revenue.collectedRevenue ?? 0,
      overdueDebt: revenue.outstandingDebt ?? stats.totalOutstandingDebt ?? 0,
      openIncidentsCount: stats.openTickets ?? 0,
    };
  },

  getCharts: async (year: number): Promise<DashboardChartsResponse> => {
    const fromMonth = `${year}-01`;
    const toMonth = `${year}-12`;
    const [occupancy, revenue] = await Promise.all([
      dashboardApi.getOccupancyReport(),
      dashboardApi.getRevenueReport({ fromMonth, toMonth }),
    ]);

    const revByMonth = new Map(
      (revenue.byMonth ?? []).map((item) => {
        const m = Number(item.month.split("-")[1] ?? 0);
        return [m, item] as const;
      }),
    );

    const months = emptyYearMonths();
    return {
      year,
      monthlyMovements: months.map((month) => ({ month, moveIn: 0, moveOut: 0 })),
      bedStatusSnapshot: {
        occupied: occupancy.occupiedBeds ?? 0,
        available: occupancy.vacantBeds ?? 0,
        maintenance: occupancy.maintenanceBeds ?? 0,
      },
      monthlyRevenue: months.map((month) => {
        const entry = revByMonth.get(month);
        return {
          month,
          expected: entry?.totalAmount ?? 0,
          collected: entry?.collectedAmount ?? 0,
        };
      }),
      monthlyExpenses: months.map((month) => ({ month, amount: 0 })),
    };
  },
};
