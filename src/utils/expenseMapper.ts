import type {
  BackendExpenseType,
  CreateFacilityExpenseRequest,
  FacilityExpenseResponse,
} from "../services/api/financialApi.ts";
import type { FacilityExpense, FacilityExpenseCategory } from "../types/invoice.ts";

const CATEGORY_FROM_API: Record<BackendExpenseType, FacilityExpenseCategory> = {
  ELECTRICITY: "Điện EVN",
  WATER: "Nước",
  INTERNET: "Internet",
  SALARY: "Lương nhân viên",
  OTHER: "Khác",
};

const CATEGORY_TO_API: Record<FacilityExpenseCategory, BackendExpenseType> = {
  "Điện EVN": "ELECTRICITY",
  "Nước": "WATER",
  "Internet": "INTERNET",
  "Lương nhân viên": "SALARY",
  "Khác": "OTHER",
};

export function toApiExpenseType(
  category: FacilityExpenseCategory,
): BackendExpenseType {
  return CATEGORY_TO_API[category] ?? "OTHER";
}

export function toUiFacilityExpense(
  dto: FacilityExpenseResponse,
): FacilityExpense {
  return {
    id: dto.id,
    category: CATEGORY_FROM_API[dto.expenseType] ?? "Khác",
    title: dto.title,
    amount: Number(dto.amount ?? 0),
    expenseDate: dto.expenseDate,
    invoiceCode: dto.invoiceCode ?? undefined,
    note: dto.notes ?? undefined,
    receiptAvailable: Boolean(dto.receipt?.available),
    receiptContentUrl: dto.receipt?.contentUrl,
    createdAt: dto.createdAt
      ? new Date(dto.createdAt).toLocaleString("vi-VN")
      : undefined,
  };
}

export function toCreateExpenseRequest(
  expense: FacilityExpense,
): CreateFacilityExpenseRequest {
  return {
    expenseType: toApiExpenseType(expense.category),
    title: expense.title.trim(),
    amount: Number(expense.amount),
    expenseDate: expense.expenseDate,
    invoiceCode: expense.invoiceCode?.trim() || undefined,
    notes: expense.note?.trim() || undefined,
  };
}
