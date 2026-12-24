import { describe, it, expect, vi, beforeEach } from "vitest";
import { contractApi } from "../services/api/contractApi.ts";
import { apiClient } from "../services/api/client.ts";
import { toUiContract } from "../utils/contractMapper.ts";

vi.mock("../services/api/client.ts", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedDelete = vi.mocked(apiClient.delete);

describe("contractApi & contractMapper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAdminContracts calls GET /admin/contracts with params", async () => {
    const payload = { content: [], totalElements: 0 };
    mockedGet.mockResolvedValueOnce({ data: payload } as never);

    const res = await contractApi.getAdminContracts({ search: "SV001", status: "ACTIVE" });

    expect(mockedGet).toHaveBeenCalledWith("/admin/contracts", {
      params: { search: "SV001", status: "ACTIVE" },
    });
    expect(res).toEqual(payload);
  });

  it("getMyContracts calls GET /tenant/contracts/me", async () => {
    mockedGet.mockResolvedValueOnce({ data: [] } as never);

    const res = await contractApi.getMyContracts();

    expect(mockedGet).toHaveBeenCalledWith("/tenant/contracts/me");
    expect(res).toEqual([]);
  });

  it("terminateContract & deleteDocument call expected endpoints", async () => {
    mockedPost.mockResolvedValueOnce({ data: { id: "c-1", status: "TERMINATED" } } as never);
    mockedDelete.mockResolvedValueOnce({ data: {} } as never);

    const terminated = await contractApi.terminateContract("c-1", "MAINTENANCE");
    expect(mockedPost).toHaveBeenCalledWith("/admin/contracts/c-1/terminate", {
      bedStatusAfterCheckout: "MAINTENANCE",
      handoverConfirmed: true,
    });
    expect(terminated.status).toBe("TERMINATED");

    await contractApi.deleteDocument("c-1", "doc-1");
    expect(mockedDelete).toHaveBeenCalledWith("/admin/contracts/c-1/documents/doc-1");
  });

  it("toUiContract maps backend ContractDetailResponse into ContractRecord", () => {
    const record = toUiContract({
      id: "c-1",
      tenantId: "t-1",
      tenantName: "Nguyen Van A",
      roomId: "r-1",
      roomNumber: "P.101",
      bedId: "b-1",
      bedCode: "G1",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      monthlyRent: 1500000,
      depositAmount: 1500000,
      status: "EXPIRING_SOON",
      documents: [
        {
          id: "d-1",
          contractId: "c-1",
          fileName: "hd.pdf",
          fileUrl: "/files/hd.pdf",
          fileType: "application/pdf",
          fileSize: 1024,
          documentCategory: "ORIGINAL_CONTRACT",
          uploadedAt: "2026-01-01T00:00:00Z",
        },
      ],
    });

    expect(record.status).toBe("Sắp hết hạn");
    expect(record.room).toBe("P.101");
    expect(record.documents?.[0]?.name).toBe("hd.pdf");
  });
});
