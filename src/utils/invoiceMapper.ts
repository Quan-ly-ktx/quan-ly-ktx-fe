import type {
  BackendInvoiceStatus,
  BackendPaymentMethod,
  InvoiceDetailResponse,
  InvoiceSummaryResponse,
} from "../services/api/invoiceApi.ts";
import type { Invoice, InvoiceStatus } from "../types/invoice.ts";

const STATUS_FROM_API: Record<BackendInvoiceStatus, InvoiceStatus> = {
  PAID: "Đã thu",
  PENDING_CONFIRMATION: "Chờ xác nhận",
  DEBT: "Nợ",
};

function formatShortDate(iso?: string | null): string {
  if (!iso) return "";
  const trimmed = iso.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split("-");
    return `${d}/${m}/${y}`;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return trimmed;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("vi-VN");
}

function mapPaymentMethod(method?: BackendPaymentMethod | null): "Trực tuyến" | "Tiền mặt" {
  return method === "CASH" ? "Tiền mặt" : "Trực tuyến";
}

function formatBillingPeriodLabel(billingPeriod?: string): string {
  if (!billingPeriod) return "Tiền phòng trọn gói";
  const match = billingPeriod.match(/^(\d{4})-(\d{2})/);
  if (!match) return "Tiền phòng trọn gói";
  return `Tiền phòng tháng ${match[2]}/${match[1]}`;
}

export function toUiInvoice(
  dto: InvoiceSummaryResponse | InvoiceDetailResponse,
): Invoice {
  const detail = dto as InvoiceDetailResponse;
  const proofAvailable = Boolean(detail.proof?.available ?? dto.proofAvailable);
  const proofSubmittedAt = detail.proof?.submittedAt ?? dto.proofSubmittedAt;

  return {
    id: dto.id,
    invoiceCode: dto.invoiceCode,
    tenantId: dto.tenantId,
    contractId: dto.contractId,
    contractCode: dto.contractCode,
    billingPeriod: dto.billingPeriod,
    tenant: dto.tenantName,
    tenantPhone: dto.tenantPhone,
    tenantEmail: dto.tenantEmail,
    tenantCccd: dto.tenantIdCardNumber,
    room: dto.roomNumber,
    bed: dto.bedCode,
    amount: Number(dto.amount ?? 0),
    due: formatShortDate(dto.dueOn),
    status: STATUS_FROM_API[dto.status] ?? "Nợ",
    late: dto.overdue ? Number(dto.overdueDays ?? 0) : 0,
    kind: formatBillingPeriodLabel(dto.billingPeriod),
    payment: dto.payment
      ? {
          amount: Number(dto.payment.amount ?? dto.amount ?? 0),
          method: mapPaymentMethod(dto.payment.paymentMethod),
          paidAt: formatDateTime(dto.payment.confirmedAt),
          confirmedBy: dto.payment.confirmedByStaffName || "Ban Quản lý",
          confirmedByStaffId: dto.payment.confirmedByStaffId,
          receiptCode: dto.payment.receiptCode,
        }
      : undefined,
    proof: proofAvailable
      ? {
          fileName: `Minh chứng ${dto.invoiceCode || dto.id}`,
          submittedAt: formatDateTime(proofSubmittedAt),
          contentUrl: detail.proof?.contentUrl,
          available: true,
        }
      : undefined,
    vietQr: detail.vietQr
      ? {
          bankBin: detail.vietQr.bankBin,
          bankName: detail.vietQr.bankName,
          accountNumber: detail.vietQr.accountNumber,
          accountName: detail.vietQr.accountName,
          amount: Number(detail.vietQr.amount ?? dto.amount ?? 0),
          transferContent: detail.vietQr.transferContent,
          qrPayload: detail.vietQr.qrPayload,
        }
      : undefined,
  };
}
