import type {
  BackendContractStatus,
  ContractDetailResponse,
  ContractSummaryResponse,
} from "../services/api/contractApi.ts";
import type { ContractRecord } from "../types/tenant.ts";

const STATUS_FROM_API: Record<BackendContractStatus, ContractRecord["status"]> = {
  ACTIVE: "Hiệu lực",
  EXPIRING_SOON: "Sắp hết hạn",
  LIQUIDATED: "Đã thanh lý",
  TERMINATED: "Đã thanh lý",
  EXPIRED: "Đã thanh lý",
};

function formatShortDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export function toUiContract(
  dto: ContractSummaryResponse | ContractDetailResponse,
): ContractRecord {
  const detail = dto as ContractDetailResponse;
  return {
    id: dto.id,
    contractCode: dto.contractCode,
    tenantId: dto.tenantId,
    tenantName: dto.tenantName,
    room: dto.roomNumber,
    roomId: dto.roomId ?? "",
    bedId: dto.bedId ?? "",
    bed: dto.bedCode,
    startDate: formatShortDate(dto.startDate),
    endDate: formatShortDate(dto.endDate),
    deposit: Number(dto.depositAmount ?? 0),
    monthlyRent: Number(dto.monthlyRent ?? 0),
    status: STATUS_FROM_API[dto.status] ?? "Hiệu lực",
    documents: (detail.documents ?? []).map((doc) => ({
      id: doc.id,
      contractId: doc.contractId,
      renewalId: doc.renewalId ?? undefined,
      name: doc.fileName,
      size: doc.fileSize,
      type: doc.fileType,
      url: doc.fileUrl,
      category: doc.documentCategory,
      uploadedAt: formatShortDate(doc.uploadedAt),
    })),
    renewals: (detail.renewals ?? []).map((renewal) => ({
      id: renewal.id,
      contractId: dto.id,
      startDate: formatShortDate(renewal.effectiveFrom),
      endDate: formatShortDate(renewal.newEndOn),
      monthlyRent: Number(renewal.monthlyRent ?? 0),
      signedAt: formatShortDate(renewal.signedOn ?? renewal.createdAt),
    })),
  };
}
