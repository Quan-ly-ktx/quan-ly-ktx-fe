import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TenantsPage } from "../pages/admin/TenantsPage.tsx";
import type { TenantRecord } from "../types/tenant.ts";

const mockUseTenants = vi.fn();
const mockUseAdminViolations = vi.fn();
const mockUseAdminViolation = vi.fn();
const mockOnboardMutateAsync = vi.fn();

vi.mock("../config/env.ts", () => ({
  env: { USE_MOCK: false },
}));

vi.mock("../services/api/roomService.ts", () => ({
  useOnboard: () => ({ mutateAsync: mockOnboardMutateAsync, isPending: false }),
}));

vi.mock("../services/api/userService.ts", () => ({
  useTenants: (...args: unknown[]) => mockUseTenants(...args),
  useUpdateTenant: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useResetTenantPassword: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("../services/api/violationService.ts", () => ({
  useAdminViolations: (...args: unknown[]) => mockUseAdminViolations(...args),
  useAdminViolation: (...args: unknown[]) => mockUseAdminViolation(...args),
}));

const sampleTenant: TenantRecord = {
  id: "02a3aeb4-5d83-461f-ad28-916b361386d9",
  name: "Nguyen Van A",
  gender: "Nam",
  cccd: "012345678901",
  email: "a@example.com",
  phone: "0901234567",
  address: "TP.HCM",
  room: "P.101",
  bed: "G01",
  monthlyRent: 1500000,
  deposit: 1500000,
  start: "01/01/2026",
  end: "31/12/2026",
  status: "Đang thuê",
};

describe("TenantsPage - Kỷ luật & Vi phạm tab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseTenants.mockReturnValue({
      data: [sampleTenant],
      refetch: vi.fn(),
    });
    mockUseAdminViolations.mockReturnValue({
      data: { content: [], totalElements: 0 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    mockUseAdminViolation.mockReturnValue({
      data: undefined,
      isFetching: false,
    });
  });

  const openViolationTab = () => {
    render(<TenantsPage rooms={[]} showToast={vi.fn()} />);
    fireEvent.click(screen.getByText("Nguyen Van A"));
    fireEvent.click(screen.getByRole("button", { name: "Kỷ luật & Vi phạm" }));
  };

  it("queries admin violations filtered by tenantId and renders empty state", () => {
    openViolationTab();

    expect(mockUseAdminViolations).toHaveBeenLastCalledWith(
      { tenantId: sampleTenant.id, size: 100 },
      { enabled: true },
    );
    expect(screen.getByText("Không có biên bản vi phạm nào.")).toBeInTheDocument();
  });

  it("renders tenant violations list and expands detail with note on click", () => {
    mockUseAdminViolations.mockReturnValue({
      data: {
        content: [
          {
            id: "v-1",
            violationCode: "VP-001",
            tenantName: "Nguyen Van A",
            issuedByStaffName: "Quản lý KTX",
            occurredOn: "2026-12-15",
            violationType: "SMOKING_FIRE",
            level: "FINE",
            fineAmount: 500000,
            createdAt: "2026-12-15T10:00:00Z",
          },
          {
            id: "v-2",
            violationCode: "VP-002",
            tenantName: "Nguyen Van A",
            issuedByStaffName: "Quản lý KTX",
            occurredOn: "2026-12-10",
            violationType: "LATE_RETURN",
            level: "REMINDER",
            fineAmount: 0,
            createdAt: "2026-12-10T23:15:00Z",
          },
        ],
        totalElements: 2,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    mockUseAdminViolation.mockImplementation((id?: string) => ({
      data:
        id === "v-1"
          ? {
              id: "v-1",
              violationCode: "VP-001",
              tenantId: sampleTenant.id,
              tenantName: "Nguyen Van A",
              issuedByStaffName: "Quản lý KTX",
              occurredOn: "2026-12-15",
              violationType: "SMOKING_FIRE",
              level: "FINE",
              fineAmount: 500000,
              note: "Hút thuốc tại hành lang tầng 2",
              createdAt: "2026-12-15T10:00:00Z",
            }
          : undefined,
      isFetching: false,
    }));

    openViolationTab();

    expect(screen.getByText("2 biên bản")).toBeInTheDocument();
    expect(screen.getByText("VP-001")).toBeInTheDocument();
    expect(screen.getByText("Hút thuốc / cháy nổ")).toBeInTheDocument();
    expect(screen.getByText("VP-002")).toBeInTheDocument();
    expect(screen.getByText("Về muộn")).toBeInTheDocument();
    // REMINDER with fineAmount: 0 should not show fine amount in badge
    expect(screen.getByText("Nhắc nhở")).toBeInTheDocument();

    fireEvent.click(screen.getByText("VP-001"));
    expect(mockUseAdminViolation).toHaveBeenLastCalledWith("v-1", { enabled: true });
    expect(screen.getByText("Hút thuốc tại hành lang tầng 2")).toBeInTheDocument();
  });

  it("renders error state and triggers refetch on retry", () => {
    const refetch = vi.fn();
    mockUseAdminViolations.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error("Lỗi kết nối máy chủ"),
      refetch,
    });

    openViolationTab();

    expect(screen.getByText("Lỗi kết nối máy chủ")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("allows onboarding with non-day-01 startDate", async () => {
    mockOnboardMutateAsync.mockResolvedValueOnce({
      tenant: sampleTenant,
      contract: {},
      account: {
        username: "012345678909",
        email: "tri@example.com",
        phone: "0987654321",
        initialPassword: "",
      },
    });

    const showToast = vi.fn();
    render(
      <TenantsPage
        rooms={[
          {
            id: "room-1",
            code: "P.101",
            floor: 1,
            type: "4 giường",
            gender: "Nam",
            total: 4,
            basePrice: 1500000,
            amenities: [],
            bedOverrides: {
              G03: { id: "bed-3", roomId: "room-1", status: "AVAILABLE" },
            },
          },
        ]}
        showToast={showToast}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Tiếp nhận người thuê/i }));
    fireEvent.change(screen.getByLabelText("Họ và tên"), { target: { value: "Tri" } });
    fireEvent.change(screen.getByLabelText("Số điện thoại"), { target: { value: "0987654321" } });
    fireEvent.change(screen.getByLabelText(/CCCD/), { target: { value: "012345678909" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "tri@example.com" } });
    fireEvent.change(screen.getByLabelText("Địa chỉ thường trú"), { target: { value: "hcm" } });
    fireEvent.change(screen.getByLabelText("Ngày bắt đầu"), { target: { value: "2026-12-29" } });
    fireEvent.change(screen.getByLabelText("Ngày kết thúc"), { target: { value: "2027-01-31" } });

    fireEvent.click(screen.getByRole("button", { name: "Xác nhận tiếp nhận" }));

    await vi.waitFor(() => {
      expect(mockOnboardMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          idCardNumber: "012345678909",
          bedId: "bed-3",
          startDate: "2026-12-29",
          endDate: "2027-01-31",
          depositAmount: 1500000,
        }),
      );
      expect(showToast).toHaveBeenCalledWith("Đã tiếp nhận và phát hành hóa đơn tháng đầu.");
    });
  });
});
