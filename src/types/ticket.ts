export type TicketStatus = "Mới giao" | "Đang xử lý" | "Hoàn thành";
export type Priority = "Khẩn cấp" | "Cao" | "Trung bình" | "Thấp";

export interface RepairMaterial {
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Ticket {
  id: string; // e.g. "SC-1049"
  room: string;
  bed?: string;
  category: string;
  title: string;
  description: string;
  reporter: string;
  phone: string;
  reporterTenantId?: string;
  createdAt: string;
  status: TicketStatus;
  priority: Priority;
  assignee?: string;
  assigneeStaffId?: string;
  materials?: RepairMaterial[];
  parts?: RepairMaterial[];
  cost?: number;
  resolution?: string;
  completedAt?: string;
}
