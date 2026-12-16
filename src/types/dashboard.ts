export interface DashboardStatisticsResponse {
  totalTenants: number;
  activeTenants: number;
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  maintenanceRooms: number;
  totalRevenueThisMonth: number;
  totalOutstandingDebt: number;
  openTickets: number;
  overdueTickets: number;
  violationsThisMonth: number;
  occupancyRate: number;
}

export interface OccupancyReportResponse {
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  vacantBeds: number;
  maintenanceBeds: number;
  overallOccupancyRate: number;
  byFloor: Array<{
    floor: number;
    totalRooms: number;
    totalBeds: number;
    occupiedBeds: number;
    vacantBeds: number;
    occupancyRate: number;
  }>;
  byRoomType: Array<{
    roomType: string;
    totalRooms: number;
    totalBeds: number;
    occupiedBeds: number;
    vacantBeds: number;
    occupancyRate: number;
    averagePrice: number;
  }>;
}

export interface RevenueReportResponse {
  totalRevenue: number;
  collectedRevenue: number;
  outstandingDebt: number;
  averageRevenuePerRoom: number;
  byMonth: Array<{
    month: string;
    totalAmount: number;
    collectedAmount: number;
    outstandingAmount: number;
    invoiceCount: number;
  }>;
  byStatus: Array<{
    status: string;
    amount: number;
    count: number;
  }>;
}

export interface ViolationReportResponse {
  totalViolations: number;
  totalFineAmount: number;
  collectedFineAmount: number;
  byType: Array<{ type: string; count: number; totalFine: number }>;
  byLevel: Array<{ level: string; count: number; totalFine: number }>;
  byMonth: Array<{ month: string; count: number; totalFine: number }>;
  topViolators: Array<{
    tenantId: string;
    tenantName: string;
    tenantCode: string;
    violationCount: number;
    totalFine: number;
  }>;
}

export interface TicketReportResponse {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  completedTickets: number;
  overdueTickets: number;
  averageResolutionTimeHours: number;
  byCategory: Array<{ category: string; count: number }>;
  byPriority: Array<{ priority: string; count: number }>;
  byStatus: Array<{ status: string; count: number }>;
  byMonth: Array<{ month: string; created: number; completed: number; overdue: number }>;
  technicianWorkload: Array<{
    staffId: string;
    staffName: string;
    assignedTickets: number;
    completedTickets: number;
    overdueTickets: number;
    completionRate: number;
  }>;
}

export interface TenantReportResponse {
  totalTenants: number;
  activeTenants: number;
  expiringContracts30Days: number;
  expiringContracts7Days: number;
  byStatus: Array<{ status: string; count: number }>;
  byFloor: Array<{ floor: number; count: number; averageMonthlyRent: number }>;
  upcomingExpiries: Array<{
    tenantId: string;
    tenantName: string;
    tenantCode: string;
    roomNumber: string;
    bedCode: string;
    contractEndDate: string;
    daysUntilExpiry: number;
    monthlyRent: number;
  }>;
}

export type ReportType =
  | "DASHBOARD"
  | "OCCUPANCY"
  | "REVENUE"
  | "VIOLATIONS"
  | "TICKETS"
  | "TENANTS";

export interface DashboardKpisResponse {
  billingPeriod: string;
  occupancyRate: number;
  occupiedBeds: number;
  totalOperationalBeds: number;
  expectedRevenue: number;
  collectedRevenue: number;
  overdueDebt: number;
  openIncidentsCount: number;
}

export interface MonthlyMovementPoint {
  month: number;
  moveIn: number;
  moveOut: number;
}

export interface BedStatusSnapshot {
  occupied: number;
  available: number;
  maintenance: number;
}

export interface MonthlyRevenuePoint {
  month: number;
  expected: number;
  collected: number;
}

export interface MonthlyExpensePoint {
  month: number;
  amount: number;
}

export interface DashboardChartsResponse {
  year: number;
  monthlyMovements: MonthlyMovementPoint[];
  bedStatusSnapshot: BedStatusSnapshot;
  monthlyRevenue: MonthlyRevenuePoint[];
  monthlyExpenses: MonthlyExpensePoint[];
}
