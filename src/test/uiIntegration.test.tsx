import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  toUiTicket,
  toCreateIncidentRequest,
  toApiIncidentCategory,
  toApiIncidentPriority,
} from "../utils/incidentMapper.ts";
import {
  toAdminViolationView,
  toPersonalViolation,
  toCreateViolationRequest,
  toUpdateViolationRequest,
} from "../utils/violationMapper.ts";
import { toUiTenantNotification } from "../utils/notificationMapper.ts";
import { NotificationsDrawer } from "../components/tenant/NotificationsDrawer.tsx";
import { DashboardKPIs } from "../components/admin/DashboardKPIs.tsx";

describe("UI Mappers & Component Integration (aligned with KTX-55-56-58-59)", () => {
  it("incidentMapper maps backend TicketDetailResponse/SummaryResponse to UI Ticket and back", () => {
    const uiTicket = toUiTicket({
      id: "inc-1",
      ticketCode: "TK-001",
      reporterTenantId: "t-1",
      reporterName: "Nguyễn Văn A",
      reporterPhone: "0901234567",
      roomId: "r-1",
      roomNumber: "P.101",
      bedId: "b-1",
      bedCode: "G1",
      category: "WATER",
      title: "Rò rỉ ống nước",
      description: "Vòi sen bị rò nước liên tục",
      priority: "URGENT",
      status: "ASSIGNED",
      assigneeStaffId: "tech-1",
      assigneeName: "Võ Văn Thịnh",
      reportImageFileKey: "https://cdn.example.com/a.jpg",
      parts: [],
      totalPartsCost: 0,
      createdAt: "2026-12-10T08:00:00Z",
      deadlineAt: "2026-12-11T08:00:00Z",
    });

    expect(uiTicket.priority).toBe("Khẩn cấp");
    expect(uiTicket.status).toBe("Mới giao");
    expect(uiTicket.category).toBe("Nước");
    expect(uiTicket.room).toBe("P.101");
    expect(uiTicket.ticketCode).toBe("TK-001");
    expect(uiTicket.cost).toBe(0);

    const req = toCreateIncidentRequest(uiTicket);
    expect(req).toMatchObject({
      roomId: "r-1",
      bedId: "b-1",
      reporterTenantId: "t-1",
      category: "WATER",
      title: "Rò rỉ ống nước",
      description: "Vòi sen bị rò nước liên tục",
      priority: "URGENT",
    });
    expect(toApiIncidentCategory("Điện")).toBe("ELECTRIC");
    expect(toApiIncidentCategory("Tiện ích")).toBe("AMENITY");
    expect(toApiIncidentCategory("Unknown")).toBe("OTHER");
    expect(toApiIncidentPriority("Cao")).toBe("HIGH");
  });

  it("violationMapper handles FINE with fineAmount, REMINDER without fineAmount, and OUTSIDER", () => {
    const fineReq = toCreateViolationRequest({
      tenantId: "t-1",
      issuedByStaffId: "staff-1",
      occurredOn: "2026-12-10",
      type: "Khách ngoài",
      level: "Phạt tiền",
      fine: 200000,
      note: "Dẫn khách ngoài qua đêm",
    });
    expect(fineReq.violationType).toBe("OUTSIDER");
    expect(fineReq.level).toBe("FINE");
    expect(fineReq.fineAmount).toBe(200000);

    const reminderReq = toCreateViolationRequest({
      tenantId: "t-1",
      issuedByStaffId: "staff-1",
      occurredOn: "2026-12-10",
      type: "Về muộn",
      level: "Nhắc nhở",
      fine: 50000,
      note: "Về sau 23h",
    });
    expect(reminderReq.level).toBe("REMINDER");
    expect(reminderReq.fineAmount).toBeUndefined();

    const dto = {
      id: "v-1",
      violationCode: "VP-001",
      tenantId: "t-1",
      tenantName: "Nguyễn Văn A",
      tenantCode: "NT-001",
      issuedByStaffName: "Quản lý KTX",
      occurredOn: "2026-12-10",
      violationType: "NOISE" as const,
      level: "WARNING" as const,
      note: "Gây ồn sau 23h",
      createdAt: "2026-12-10T10:05:00Z",
    };
    const adminView = toAdminViolationView(dto);
    expect(adminView.level).toBe("Cảnh cáo");
    expect(adminView.violationCode).toBe("VP-001");
    expect(adminView.tenantCode).toBe("NT-001");
    expect(adminView.issuedByStaffName).toBe("Quản lý KTX");
    expect(adminView.occurredOn).toBe("2026-12-10");
    expect(toPersonalViolation(dto).type).toBe("Gây ồn");

    const updateReq = toUpdateViolationRequest({
      occurredOn: "2026-12-11",
      type: "Vệ sinh",
      level: "Phạt tiền",
      fine: 150000,
      note: "Cập nhật biên bản",
    });
    expect(updateReq).toEqual({
      occurredOn: "2026-12-11",
      violationType: "HYGIENE",
      level: "FINE",
      fineAmount: 150000,
      note: "Cập nhật biên bản",
    });
  });

  it("notificationMapper converts backend NotificationSummaryResponse and NotificationsDrawer handles read actions", () => {
    const uiNotice = toUiTenantNotification({
      id: "n-1",
      eventType: "VIOLATION_CREATED",
      title: "Biên bản vi phạm",
      body: "Bạn vừa nhận biên bản nhắc nhở",
      read: false,
      createdAt: "2026-12-10T09:00:00Z",
    });
    expect(uiNotice.type).toBe("violation");
    expect(uiNotice.read).toBe(false);

    const onMarkAllRead = vi.fn();
    const onMarkRead = vi.fn();

    render(
      <NotificationsDrawer
        open={true}
        onClose={() => {}}
        notifications={[uiNotice]}
        onMarkAllRead={onMarkAllRead}
        onMarkRead={onMarkRead}
      />,
    );

    expect(screen.getByText("Biên bản vi phạm")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Biên bản vi phạm"));
    expect(onMarkRead).toHaveBeenCalledWith("n-1");

    fireEvent.click(screen.getByText("Đánh dấu tất cả đã đọc"));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
  });

  it("DashboardKPIs renders real API KPIs when apiKpis is provided", () => {
    render(
      <DashboardKPIs
        invoices={[]}
        rooms={[]}
        tenants={[]}
        tickets={[]}
        contracts={[]}
        period="2026-12"
        apiKpis={{
          billingPeriod: "2026-12",
          occupancyRate: 87.5,
          occupiedBeds: 35,
          totalOperationalBeds: 40,
          expectedRevenue: 60000000,
          collectedRevenue: 45000000,
          overdueDebt: 5000000,
          openIncidentsCount: 4,
        }}
      />,
    );

    expect(screen.getByText("35/40 giường · hiện tại, gồm giường bảo trì trong mẫu số")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });
});
