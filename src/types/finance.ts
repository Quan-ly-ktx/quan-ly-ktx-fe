export interface PersonalViolation {
  id: string; // e.g. "VP-2026-001"
  tenantId: string;
  tenantName: string;
  room: string;
  ruleCode: string;
  ruleTitle: string;
  penaltyAmount: number;
  issuedAt: string;
  billedPeriod?: string;
  notes?: string;
}

export interface FacilityExpense {
  id: string;
  period: string; // "YYYY-MM"
  category: "Lương nhân viên" | "Sửa chữa lớn" | "Tiện ích tòa nhà" | "Khác" | string;
  description: string;
  amount: number;
  paidAt: string;
  recipient?: string;
}

export interface FinancialSummary {
  period: string;
  roomRevenue: number;
  serviceRevenue: number;
  penaltyRevenue: number;
  collectedRevenue: number;
  debtRevenue: number;
  repairExpenses: number;
  operatingExpenses: number;
  estimatedNetProfit: number;
}
