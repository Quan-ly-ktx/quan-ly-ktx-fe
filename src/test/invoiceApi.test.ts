import { describe, it, expect, vi, beforeEach } from "vitest";
import { invoiceApi } from "../services/api/invoiceApi.ts";
import { apiClient } from "../services/api/client.ts";
import { toUiInvoice } from "../utils/invoiceMapper.ts";

vi.mock("../services/api/client.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/api/client.ts")>();
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
    },
  };
});

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedPatch = vi.mocked(apiClient.patch);

describe("invoiceApi & invoiceMapper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls admin invoice list, summary, detail, batch, and payment endpoints", async () => {
    mockedGet.mockResolvedValueOnce({ data: { content: [], totalElements: 0 } } as never);
    await invoiceApi.getAdminInvoices({ status: "DEBT" });
    expect(mockedGet).toHaveBeenCalledWith("/admin/invoices", {
      params: { size: 200, status: "DEBT" },
    });

    mockedGet.mockResolvedValueOnce({ data: { paidAmount: 3000000, paidCount: 2 } } as never);
    await invoiceApi.getAdminInvoiceSummary("2026-12-01");
    expect(mockedGet).toHaveBeenCalledWith("/admin/invoices/summary", {
      params: { billingPeriod: "2026-12-01" },
    });

    mockedPost.mockResolvedValueOnce({ data: { issuedCount: 5, issuedInvoices: [] } } as never);
    await invoiceApi.issueMonthlyBatch("2026-12-01");
    expect(mockedPost).toHaveBeenCalledWith("/admin/invoices/issue-batch", {
      billingPeriod: "2026-12-01",
    });

    mockedPatch.mockResolvedValueOnce({ data: { id: "inv-1", status: "PAID" } } as never);
    await invoiceApi.confirmCashPayment("inv-1");
    expect(mockedPatch).toHaveBeenCalledWith("/admin/invoices/inv-1/confirm-cash");

    mockedPatch.mockResolvedValueOnce({ data: { id: "inv-1", status: "PAID" } } as never);
    await invoiceApi.confirmTransferPayment("inv-1");
    expect(mockedPatch).toHaveBeenCalledWith("/admin/invoices/inv-1/confirm-transfer");

    mockedPatch.mockResolvedValueOnce({ data: { id: "inv-1", status: "DEBT" } } as never);
    await invoiceApi.rejectInvoiceProof("inv-1");
    expect(mockedPatch).toHaveBeenCalledWith("/admin/invoices/inv-1/reject-proof");
  });

  it("calls tenant invoice list, proof upload, and blob content endpoints", async () => {
    mockedGet.mockResolvedValueOnce({ data: [] } as never);
    await invoiceApi.getTenantInvoices();
    expect(mockedGet).toHaveBeenCalledWith("/tenant/invoices", { params: undefined });

    mockedPost.mockResolvedValueOnce({ data: { id: "inv-1", status: "PENDING_CONFIRMATION" } } as never);
    const file = new File(["img"], "receipt.png", { type: "image/png" });
    await invoiceApi.submitTenantInvoiceProof("inv-1", file);
    expect(mockedPost).toHaveBeenCalledWith("/tenant/invoices/inv-1/proof", expect.any(FormData));

    const blob = new Blob(["abc"]);
    mockedGet.mockResolvedValueOnce({ data: blob } as never);
    const resBlob = await invoiceApi.getTenantInvoiceProofContent("inv-1");
    expect(mockedGet).toHaveBeenCalledWith("/tenant/invoices/inv-1/proof/content", {
      responseType: "blob",
    });
    expect(resBlob).toBe(blob);
  });

  it("toUiInvoice maps InvoiceDetailResponse with VietQR and proof", () => {
    const ui = toUiInvoice({
      id: "inv-uuid-1",
      invoiceCode: "HD-202612-001",
      contractId: "c-1",
      tenantId: "t-1",
      tenantName: "Nguyễn Văn A",
      roomNumber: "P.101",
      bedCode: "G01",
      billingPeriod: "2026-12-01",
      amount: 1500000,
      dueOn: "2026-12-05",
      status: "PENDING_CONFIRMATION",
      overdue: false,
      overdueDays: 0,
      proofAvailable: true,
      proofSubmittedAt: "2026-12-02T10:00:00Z",
      proof: {
        available: true,
        submittedAt: "2026-12-02T10:00:00Z",
        contentUrl: "/api/v1/tenant/invoices/inv-uuid-1/proof/content",
      },
      vietQr: {
        bankBin: "970422",
        bankName: "MB Bank",
        accountNumber: "0123456789",
        accountName: "KTX HUB",
        amount: 1500000,
        transferContent: "KTX HD-202612-001",
        qrPayload: "000201010212...",
      },
    });

    expect(ui.invoiceCode).toBe("HD-202612-001");
    expect(ui.status).toBe("Chờ xác nhận");
    expect(ui.due).toBe("05/12/2026");
    expect(ui.proof?.available).toBe(true);
    expect(ui.vietQr?.bankName).toBe("MB Bank");
  });
});
