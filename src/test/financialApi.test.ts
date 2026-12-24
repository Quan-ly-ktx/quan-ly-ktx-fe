import { describe, it, expect, vi, beforeEach } from "vitest";
import { financialApi } from "../services/api/financialApi.ts";
import { apiClient } from "../services/api/client.ts";
import { toCreateExpenseRequest, toUiFacilityExpense } from "../utils/expenseMapper.ts";

vi.mock("../services/api/client.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/api/client.ts")>();
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    },
  };
});

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedPut = vi.mocked(apiClient.put);
const mockedDelete = vi.mocked(apiClient.delete);

describe("financialApi & expenseMapper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls facility expense CRUD and receipt endpoints", async () => {
    mockedGet.mockResolvedValueOnce({ data: { content: [] } } as never);
    await financialApi.getExpenses({ period: "2026-12" });
    expect(mockedGet).toHaveBeenCalledWith("/admin/expenses", {
      params: { size: 200, period: "2026-12" },
    });

    const req = toCreateExpenseRequest({
      id: "tmp",
      category: "Điện EVN",
      title: "Tiền điện tháng 12",
      amount: 12000000,
      expenseDate: "2026-12-10",
      invoiceCode: "EVN-12",
      note: "Đã thanh toán",
    });
    expect(req.expenseType).toBe("ELECTRICITY");

    mockedPost.mockResolvedValueOnce({ data: { id: "e-1", ...req } } as never);
    await financialApi.createExpense(req);
    expect(mockedPost).toHaveBeenCalledWith("/admin/expenses", req);

    mockedPut.mockResolvedValueOnce({ data: { id: "e-1", ...req } } as never);
    await financialApi.updateExpense("e-1", req);
    expect(mockedPut).toHaveBeenCalledWith("/admin/expenses/e-1", req);

    const file = new File(["pdf"], "evn.pdf", { type: "application/pdf" });
    mockedPost.mockResolvedValueOnce({ data: { id: "e-1" } } as never);
    await financialApi.uploadExpenseReceipt("e-1", file);
    expect(mockedPost).toHaveBeenCalledWith("/admin/expenses/e-1/receipt", expect.any(FormData));

    mockedDelete.mockResolvedValueOnce({ data: { id: "e-1" } } as never);
    await financialApi.deleteExpenseReceipt("e-1");
    expect(mockedDelete).toHaveBeenCalledWith("/admin/expenses/e-1/receipt");

    mockedDelete.mockResolvedValueOnce({ data: {} } as never);
    await financialApi.deleteExpense("e-1");
    expect(mockedDelete).toHaveBeenCalledWith("/admin/expenses/e-1");
  });

  it("calls financial net-profit report and export endpoints", async () => {
    mockedGet.mockResolvedValueOnce({ data: { period: "2026-12", estimatedNetProfit: 5000000 } } as never);
    const report = await financialApi.getNetProfitReport("2026-12");
    expect(mockedGet).toHaveBeenCalledWith("/admin/financial-reports/net-profit", {
      params: { period: "2026-12" },
    });
    expect(report.estimatedNetProfit).toBe(5000000);

    const blob = new Blob(["xlsx"]);
    mockedGet.mockResolvedValueOnce({ data: blob } as never);
    const file = await financialApi.exportNetProfitReport("2026-12", "XLSX");
    expect(mockedGet).toHaveBeenCalledWith("/admin/financial-reports/net-profit/export", {
      params: { period: "2026-12", format: "XLSX" },
      responseType: "blob",
    });
    expect(file).toBe(blob);
  });

  it("toUiFacilityExpense maps backend FacilityExpenseResponse", () => {
    const ui = toUiFacilityExpense({
      id: "exp-1",
      expenseType: "SALARY",
      title: "Lương tháng 12",
      amount: 25000000,
      expenseDate: "2026-12-20",
      invoiceCode: "SAL-12",
      notes: "Nhân sự trực KTX",
      receipt: { available: true, contentUrl: "/api/v1/admin/expenses/exp-1/receipt/content" },
    });
    expect(ui.category).toBe("Lương nhân viên");
    expect(ui.receiptAvailable).toBe(true);
    expect(ui.note).toBe("Nhân sự trực KTX");
  });
});
