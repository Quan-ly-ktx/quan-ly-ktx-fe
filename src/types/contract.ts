export type ContractStatus = "Còn hiệu lực" | "Hiệu lực" | "Sắp hết hạn" | "Đã thanh lý";

export interface ContractAddendum {
  id: string;
  signedAt: string;
  note: string;
  newRent?: number;
}

export interface ContractSettlement {
  deductions: number;
  deductionReason?: string;
  refundAmount: number;
  settledAt: string;
}

export interface ContractRecord {
  id: string;
  tenantId: string;
  tenantName: string;
  room: string;
  bed: string;
  startDate: string;
  endDate: string;
  rent: number;
  deposit: number;
  status: ContractStatus;
  addenda?: ContractAddendum[];
  appendixes?: ContractAddendum[];
  settlement?: ContractSettlement;
}
