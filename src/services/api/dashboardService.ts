import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./dashboardApi.ts";

export function useDashboardKpis(billingPeriod: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["dashboard-kpis", billingPeriod],
    queryFn: () => dashboardApi.getKpis(billingPeriod),
    enabled: (options?.enabled ?? true) && !!billingPeriod,
  });
}

export function useDashboardCharts(year: number, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["dashboard-charts", year],
    queryFn: () => dashboardApi.getCharts(year),
    enabled: (options?.enabled ?? true) && Number.isInteger(year) && year > 0,
  });
}

export function useViolationReport(
  params?: { fromDate?: string; toDate?: string },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["report-violations", params],
    queryFn: () => dashboardApi.getViolationReport(params),
    enabled: options?.enabled ?? true,
  });
}

export function useTicketReport(
  params?: { fromDate?: string; toDate?: string },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["report-tickets", params],
    queryFn: () => dashboardApi.getTicketReport(params),
    enabled: options?.enabled ?? true,
  });
}

export function useTenantReport(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["report-tenants"],
    queryFn: () => dashboardApi.getTenantReport(),
    enabled: options?.enabled ?? true,
  });
}
