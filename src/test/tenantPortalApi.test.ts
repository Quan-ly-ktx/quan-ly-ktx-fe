import { describe, it, expect, vi, beforeEach } from "vitest";
import { tenantPortalApi } from "../services/api/tenantPortalApi.ts";
import { vehicleApi } from "../services/api/vehicleApi.ts";
import { contractApi } from "../services/api/contractApi.ts";
import { apiClient } from "../services/api/client.ts";

vi.mock("../services/api/client.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/api/client.ts")>();
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
    },
  };
});

const mockedGet = vi.mocked(apiClient.get);

describe("tenantPortalApi, vehicle evidence, and contract document streaming", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("tenantPortalApi.getRoomCard calls GET /tenant/portal/room-card", async () => {
    const payload = {
      tenantId: "t-1",
      fullName: "Nguyễn Văn A",
      residentStatus: "ACTIVE",
      hasActiveResidency: true,
      hasHistoryAccess: true,
      unreadNotificationCount: 2,
    };
    mockedGet.mockResolvedValueOnce({ data: payload } as never);

    const res = await tenantPortalApi.getRoomCard();
    expect(mockedGet).toHaveBeenCalledWith("/tenant/portal/room-card");
    expect(res.fullName).toBe("Nguyễn Văn A");
  });

  it("vehicleApi evidence endpoints stream blobs for admin and tenant", async () => {
    const blob = new Blob(["img"]);
    mockedGet.mockResolvedValue({ data: blob } as never);

    await vehicleApi.getAdminVehicleEvidence("v-1", "front");
    expect(mockedGet).toHaveBeenCalledWith("/admin/vehicles/v-1/evidence/front", {
      responseType: "blob",
    });

    await vehicleApi.getAdminChangeRequestEvidence("cr-1", "back");
    expect(mockedGet).toHaveBeenCalledWith("/admin/vehicle-change-requests/cr-1/evidence/back", {
      responseType: "blob",
    });

    await vehicleApi.getTenantVehicleEvidence("v-1", "front");
    expect(mockedGet).toHaveBeenCalledWith("/tenant/vehicles/v-1/evidence/front", {
      responseType: "blob",
    });

    await vehicleApi.getTenantChangeRequestEvidence("cr-1", "back");
    expect(mockedGet).toHaveBeenCalledWith("/tenant/vehicle-change-requests/cr-1/evidence/back", {
      responseType: "blob",
    });
  });

  it("contractApi supports tenant contract history and document content streaming", async () => {
    mockedGet.mockResolvedValueOnce({ data: [] } as never);
    await contractApi.getMyContractHistory();
    expect(mockedGet).toHaveBeenCalledWith("/tenant/contracts");

    const blob = new Blob(["doc"]);
    mockedGet.mockResolvedValueOnce({ data: blob } as never);
    await contractApi.getAdminDocumentContent("c-1", "d-1");
    expect(mockedGet).toHaveBeenCalledWith("/admin/contracts/c-1/documents/d-1/content", {
      responseType: "blob",
    });

    mockedGet.mockResolvedValueOnce({ data: blob } as never);
    await contractApi.getTenantDocumentContent("c-1", "d-1");
    expect(mockedGet).toHaveBeenCalledWith("/tenant/contracts/c-1/documents/d-1/content", {
      responseType: "blob",
    });
  });
});
