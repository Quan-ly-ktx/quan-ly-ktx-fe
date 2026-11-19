export type InvoiceStatus = "Đã thu" | "Nợ" | "Chờ xác nhận";
export type PaymentMethod = "VietQR" | "Tiền mặt";

export interface InvoiceItem {
  name: string;
  amount: number;
}

export interface InvoicePayment {
  paidAt?: string;
  method: PaymentMethod;
  confirmedBy?: string;
  receiptNumber?: string;
  proofUrl?: string;
  proofUploadedAt?: string;
  note?: string;
}

export interface Invoice {
  id: string; // e.g. "INV-2026-03-001"
  contractId?: string;
  tenantId: string;
  tenant: string;
  tenantName?: string;
  room: string;
  bed: string;
  amount: number;
  due: string;
  billingPeriod: string; // "YYYY-MM"
  status: InvoiceStatus;
  items: InvoiceItem[];
  payment?: InvoicePayment;
  paidAt?: string;
  cashNote?: string;
  paymentProofUrl?: string;
}
