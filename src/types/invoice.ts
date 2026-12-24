export type PaymentRecord = {
  amount: number;
  method: "Trực tuyến" | "Tiền mặt";
  paidAt: string;
  confirmedBy: string;
  confirmedByStaffId?: string;
  receiptCode?: string;
};

export type InvoiceStatus = "Đã thu" | "Nợ" | "Chờ xác nhận";

export type PaymentProof = {
  fileName: string;
  submittedAt: string;
  dataUrl?: string;
  contentUrl?: string;
  available?: boolean;
  file?: File;
};

export type VietQrInfo = {
  bankBin: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  transferContent: string;
  qrPayload: string;
};

export type Invoice = {
  id: string;
  invoiceCode?: string;
  tenantId?: string;
  contractId: string;
  contractCode?: string;
  billingPeriod: string;
  tenant: string;
  tenantPhone?: string;
  tenantEmail?: string;
  tenantCccd?: string;
  room: string;
  bed: string;
  amount: number;
  due: string;
  status: InvoiceStatus;
  payment?: PaymentRecord;
  proof?: PaymentProof;
  vietQr?: VietQrInfo;
  late?: number;
  kind?: string;
};

export type TenantInvoice = {
  id: string;
  invoiceCode?: string;
  month: string;
  amount: number;
  dueDate: string;
  status: "Chưa thanh toán" | "Chờ xác nhận" | "Đã thanh toán";
  late?: number;
  rent: number;
  electric: { old: number; cur: number; used: number; amount: number };
  water: { old: number; cur: number; used: number; amount: number };
  service: number;
  proof?: { name: string; time: string };
  vietQr?: VietQrInfo;
};

export type FacilityExpenseCategory = "Điện EVN" | "Nước" | "Internet" | "Lương nhân viên" | "Khác";

export type FacilityExpense = {
  id: string;
  category: FacilityExpenseCategory;
  title: string;
  amount: number;
  expenseDate: string;
  invoiceCode?: string;
  receiptImage?: string;
  receiptAvailable?: boolean;
  receiptContentUrl?: string;
  receiptFile?: File;
  removeReceipt?: boolean;
  note?: string;
  createdAt?: string;
};
