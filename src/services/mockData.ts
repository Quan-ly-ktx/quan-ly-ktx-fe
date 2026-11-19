import type {
  RoomRecord,
  TenantRecord,
  ContractRecord,
  Invoice,
  Ticket,
  TenantVehicle,
  VehicleChangeRequest,
  PersonalViolation,
  FacilityExpense,
  Notice,
  TechnicianStaff,
  Priority,
  FinancialSummary,
  BedStatus,
} from "../types";

export const PRIORITIES: Priority[] = ["Khẩn cấp", "Cao", "Trung bình", "Thấp"];

export const priorityRank: Record<Priority, number> = {
  "Khẩn cấp": 4,
  Cao: 3,
  "Trung bình": 2,
  Thấp: 1,
};

export function money(amount: number): string {
  return amount.toLocaleString("vi-VN") + " đ";
}

export const initialRooms: RoomRecord[] = [
  {
    id: "r1",
    code: "101",
    floor: 1,
    gender: "Nam",
    capacity: 4,
    basePrice: 1800000,
    amenities: ["Điều hòa", "Nóng lạnh", "Tủ đồ cá nhân", "Bàn học"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-1001", tenantName: "Nguyễn Văn An" },
      { id: "G02", label: "Giường 2", status: "Đang ở", tenantId: "T-1002", tenantName: "Trần Minh Quân" },
      { id: "G03", label: "Giường 3", status: "Trống sẵn sàng" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r2",
    code: "102",
    floor: 1,
    gender: "Nam",
    capacity: 4,
    basePrice: 1800000,
    amenities: ["Điều hòa", "Nóng lạnh", "Tủ đồ cá nhân"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-1003", tenantName: "Lê Hoàng Long" },
      { id: "G02", label: "Giường 2", status: "Đang bảo dưỡng" },
      { id: "G03", label: "Giường 3", status: "Trống sẵn sàng" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r3",
    code: "201",
    floor: 2,
    gender: "Nữ",
    capacity: 4,
    basePrice: 1950000,
    amenities: ["Điều hòa", "Nóng lạnh", "Tủ lạnh mini", "Ban công", "Bàn học"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-2001", tenantName: "Phạm Thùy Linh" },
      { id: "G02", label: "Giường 2", status: "Đang ở", tenantId: "T-2002", tenantName: "Đỗ Mai Hương" },
      { id: "G03", label: "Giường 3", status: "Đang ở", tenantId: "T-2003", tenantName: "Hoàng Kim Yến" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r4",
    code: "202",
    floor: 2,
    gender: "Nữ",
    capacity: 4,
    basePrice: 1900000,
    amenities: ["Điều hòa", "Nóng lạnh", "Tủ đồ cá nhân"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-2004", tenantName: "Vũ Phương Thảo" },
      { id: "G02", label: "Giường 2", status: "Trống sẵn sàng" },
      { id: "G03", label: "Giường 3", status: "Trống sẵn sàng" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r5",
    code: "301",
    floor: 3,
    gender: "Nam",
    capacity: 6,
    basePrice: 1600000,
    amenities: ["Điều hòa", "Nóng lạnh", "Bàn học chung"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-1004", tenantName: "Đặng Tiến Dũng" },
      { id: "G02", label: "Giường 2", status: "Đang ở", tenantId: "T-1005", tenantName: "Bùi Quốc Huy" },
      { id: "G03", label: "Giường 3", status: "Đang ở", tenantId: "T-1006", tenantName: "Dương Minh Trí" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
      { id: "G05", label: "Giường 5", status: "Trống sẵn sàng" },
      { id: "G06", label: "Giường 6", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r6",
    code: "302",
    floor: 3,
    gender: "Nam",
    capacity: 4,
    basePrice: 1750000,
    amenities: ["Điều hòa", "Nóng lạnh", "Tủ đồ cá nhân"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Trống sẵn sàng" },
      { id: "G02", label: "Giường 2", status: "Trống sẵn sàng" },
      { id: "G03", label: "Giường 3", status: "Trống sẵn sàng" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r7",
    code: "401",
    floor: 4,
    gender: "Nữ",
    capacity: 4,
    basePrice: 2000000,
    amenities: ["Điều hòa", "Nóng lạnh", "Tủ lạnh", "Máy giặt riêng", "Ban công"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-2005", tenantName: "Ngô Mỹ Duyên" },
      { id: "G02", label: "Giường 2", status: "Đang ở", tenantId: "T-2006", tenantName: "Lý Diệu Linh" },
      { id: "G03", label: "Giường 3", status: "Trống sẵn sàng" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r8",
    code: "402",
    floor: 4,
    gender: "Nữ",
    capacity: 4,
    basePrice: 1950000,
    amenities: ["Điều hòa", "Nóng lạnh", "Bàn học riêng"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Trống sẵn sàng" },
      { id: "G02", label: "Giường 2", status: "Trống sẵn sàng" },
      { id: "G03", label: "Giường 3", status: "Trống sẵn sàng" },
      { id: "G04", label: "Giường 4", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r9",
    code: "501",
    floor: 5,
    gender: "Nam",
    capacity: 2,
    basePrice: 2400000,
    amenities: ["Studio cao cấp", "Điều hòa 2 chiều", "Bếp từ mini", "Tủ lạnh", "Smart TV"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang ở", tenantId: "T-1007", tenantName: "Trương Vĩnh Kỳ" },
      { id: "G02", label: "Giường 2", status: "Trống sẵn sàng" },
    ],
  },
  {
    id: "r10",
    code: "502",
    floor: 5,
    gender: "Nữ",
    capacity: 2,
    basePrice: 2400000,
    amenities: ["Studio cao cấp", "Điều hòa 2 chiều", "Bếp từ mini", "Ban công view hồ"],
    status: "active",
    slots: [
      { id: "G01", label: "Giường 1", status: "Đang bảo dưỡng" },
      { id: "G02", label: "Giường 2", status: "Trống sẵn sàng" },
    ],
  },
];

export const initialTenants: TenantRecord[] = [
  {
    id: "T-1001",
    name: "Nguyễn Văn An",
    gender: "Nam",
    cccd: "079203001234",
    phone: "0903123456",
    email: "user@gmail.com",
    school: "ĐH Bách Khoa",
    room: "101",
    bed: "G01",
    start: "2025-09-01",
    end: "2026-08-31",
    deposit: 1800000,
    status: "Đang thuê",
  },
  {
    id: "T-1002",
    name: "Trần Minh Quân",
    gender: "Nam",
    cccd: "079203001235",
    phone: "0912345678",
    email: "tmquan@gmail.com",
    school: "ĐH Kinh Tế",
    room: "101",
    bed: "G02",
    start: "2025-09-01",
    end: "2026-08-31",
    deposit: 1800000,
    status: "Đang thuê",
  },
  {
    id: "T-1003",
    name: "Lê Hoàng Long",
    gender: "Nam",
    cccd: "079203001236",
    phone: "0988776655",
    email: "longlh@gmail.com",
    school: "ĐH Khoa Học Tự Nhiên",
    room: "102",
    bed: "G01",
    start: "2025-10-01",
    end: "2026-04-01",
    deposit: 1800000,
    status: "Sắp hết hạn",
  },
  {
    id: "T-2001",
    name: "Phạm Thùy Linh",
    gender: "Nữ",
    cccd: "079304009876",
    phone: "0934567890",
    email: "linhpt@gmail.com",
    school: "ĐH Ngoại Thương",
    room: "201",
    bed: "G01",
    start: "2025-09-01",
    end: "2026-08-31",
    deposit: 1950000,
    status: "Đang thuê",
  },
  {
    id: "T-2002",
    name: "Đỗ Mai Hương",
    gender: "Nữ",
    cccd: "079304009877",
    phone: "0945678901",
    email: "huongdm@gmail.com",
    school: "ĐH Ngoại Thương",
    room: "201",
    bed: "G02",
    start: "2025-09-01",
    end: "2026-08-31",
    deposit: 1950000,
    status: "Đang thuê",
  },
  {
    id: "T-2003",
    name: "Hoàng Kim Yến",
    gender: "Nữ",
    cccd: "079304009878",
    phone: "0956789012",
    email: "yenhk@gmail.com",
    school: "ĐH Y Dược",
    room: "201",
    bed: "G03",
    start: "2025-09-15",
    end: "2026-09-14",
    deposit: 1950000,
    status: "Đang thuê",
  },
  {
    id: "T-2004",
    name: "Vũ Phương Thảo",
    gender: "Nữ",
    cccd: "079304009879",
    phone: "0967890123",
    email: "thaovp@gmail.com",
    school: "ĐH Sư Phạm",
    room: "202",
    bed: "G01",
    start: "2025-11-01",
    end: "2026-10-31",
    deposit: 1900000,
    status: "Đang thuê",
  },
  {
    id: "T-1004",
    name: "Đặng Tiến Dũng",
    gender: "Nam",
    cccd: "079203001237",
    phone: "0978901234",
    email: "dungdt@gmail.com",
    school: "ĐH Bách Khoa",
    room: "301",
    bed: "G01",
    start: "2025-09-01",
    end: "2026-08-31",
    deposit: 1600000,
    status: "Đang thuê",
  },
  {
    id: "T-1005",
    name: "Bùi Quốc Huy",
    gender: "Nam",
    cccd: "079203001238",
    phone: "0989012345",
    email: "huybq@gmail.com",
    school: "ĐH Công Nghệ Thông Tin",
    room: "301",
    bed: "G02",
    start: "2025-09-01",
    end: "2026-08-31",
    deposit: 1600000,
    status: "Đang thuê",
  },
  {
    id: "T-1006",
    name: "Dương Minh Trí",
    gender: "Nam",
    cccd: "079203001239",
    phone: "0990123456",
    email: "tridm@gmail.com",
    school: "ĐH Giao Thông Vận Tải",
    room: "301",
    bed: "G03",
    start: "2025-10-15",
    end: "2026-04-15",
    deposit: 1600000,
    status: "Sắp hết hạn",
  },
  {
    id: "T-2005",
    name: "Ngô Mỹ Duyên",
    gender: "Nữ",
    cccd: "079304009880",
    phone: "0901234567",
    email: "duyennm@gmail.com",
    school: "ĐH Kiến Trúc",
    room: "401",
    bed: "G01",
    start: "2025-08-01",
    end: "2026-07-31",
    deposit: 2000000,
    status: "Đang thuê",
  },
  {
    id: "T-2006",
    name: "Lý Diệu Linh",
    gender: "Nữ",
    cccd: "079304009881",
    phone: "0912349999",
    email: "linhld@gmail.com",
    school: "ĐH Mỹ Thuật",
    room: "401",
    bed: "G02",
    start: "2025-08-01",
    end: "2026-07-31",
    deposit: 2000000,
    status: "Đang thuê",
  },
  {
    id: "T-1007",
    name: "Trương Vĩnh Kỳ",
    gender: "Nam",
    cccd: "079203001240",
    phone: "0923458888",
    email: "kytv@gmail.com",
    school: "ĐH RMIT",
    room: "501",
    bed: "G01",
    start: "2025-07-01",
    end: "2026-06-30",
    deposit: 2400000,
    status: "Đang thuê",
  },
];

export const initialContracts: ContractRecord[] = [
  {
    id: "HD-2025-09-001",
    tenantId: "T-1001",
    tenantName: "Nguyễn Văn An",
    room: "101",
    bed: "G01",
    startDate: "2025-09-01",
    endDate: "2026-08-31",
    rent: 1800000,
    deposit: 1800000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-09-002",
    tenantId: "T-1002",
    tenantName: "Trần Minh Quân",
    room: "101",
    bed: "G02",
    startDate: "2025-09-01",
    endDate: "2026-08-31",
    rent: 1800000,
    deposit: 1800000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-10-003",
    tenantId: "T-1003",
    tenantName: "Lê Hoàng Long",
    room: "102",
    bed: "G01",
    startDate: "2025-10-01",
    endDate: "2026-04-01",
    rent: 1800000,
    deposit: 1800000,
    status: "Sắp hết hạn",
  },
  {
    id: "HD-2025-09-004",
    tenantId: "T-2001",
    tenantName: "Phạm Thùy Linh",
    room: "201",
    bed: "G01",
    startDate: "2025-09-01",
    endDate: "2026-08-31",
    rent: 1950000,
    deposit: 1950000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-09-005",
    tenantId: "T-2002",
    tenantName: "Đỗ Mai Hương",
    room: "201",
    bed: "G02",
    startDate: "2025-09-01",
    endDate: "2026-08-31",
    rent: 1950000,
    deposit: 1950000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-09-006",
    tenantId: "T-2003",
    tenantName: "Hoàng Kim Yến",
    room: "201",
    bed: "G03",
    startDate: "2025-09-15",
    endDate: "2026-09-14",
    rent: 1950000,
    deposit: 1950000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-11-007",
    tenantId: "T-2004",
    tenantName: "Vũ Phương Thảo",
    room: "202",
    bed: "G01",
    startDate: "2025-11-01",
    endDate: "2026-10-31",
    rent: 1900000,
    deposit: 1900000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-09-008",
    tenantId: "T-1004",
    tenantName: "Đặng Tiến Dũng",
    room: "301",
    bed: "G01",
    startDate: "2025-09-01",
    endDate: "2026-08-31",
    rent: 1600000,
    deposit: 1600000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-09-009",
    tenantId: "T-1005",
    tenantName: "Bùi Quốc Huy",
    room: "301",
    bed: "G02",
    startDate: "2025-09-01",
    endDate: "2026-08-31",
    rent: 1600000,
    deposit: 1600000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-10-010",
    tenantId: "T-1006",
    tenantName: "Dương Minh Trí",
    room: "301",
    bed: "G03",
    startDate: "2025-10-15",
    endDate: "2026-04-15",
    rent: 1600000,
    deposit: 1600000,
    status: "Sắp hết hạn",
  },
  {
    id: "HD-2025-08-011",
    tenantId: "T-2005",
    tenantName: "Ngô Mỹ Duyên",
    room: "401",
    bed: "G01",
    startDate: "2025-08-01",
    endDate: "2026-07-31",
    rent: 2000000,
    deposit: 2000000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-08-012",
    tenantId: "T-2006",
    tenantName: "Lý Diệu Linh",
    room: "401",
    bed: "G02",
    startDate: "2025-08-01",
    endDate: "2026-07-31",
    rent: 2000000,
    deposit: 2000000,
    status: "Còn hiệu lực",
  },
  {
    id: "HD-2025-07-013",
    tenantId: "T-1007",
    tenantName: "Trương Vĩnh Kỳ",
    room: "501",
    bed: "G01",
    startDate: "2025-07-01",
    endDate: "2026-06-30",
    rent: 2400000,
    deposit: 2400000,
    status: "Còn hiệu lực",
  },
];

export const initialInvoices: Invoice[] = [
  {
    id: "INV-2026-03-001",
    tenantId: "T-1001",
    tenant: "Nguyễn Văn An",
    room: "101",
    bed: "G01",
    amount: 2150000,
    due: "2026-03-05",
    billingPeriod: "2026-03",
    status: "Chờ xác nhận",
    items: [
      { name: "Tiền phòng tháng 03/2026", amount: 1800000 },
      { name: "Điện nước khoán", amount: 250000 },
      { name: "Phí dịch vụ & gửi xe", amount: 100000 },
    ],
    payment: {
      method: "VietQR",
      proofUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80",
      proofUploadedAt: "2026-03-02 09:15",
    },
  },
  {
    id: "INV-2026-03-002",
    tenantId: "T-1002",
    tenant: "Trần Minh Quân",
    room: "101",
    bed: "G02",
    amount: 2150000,
    due: "2026-03-05",
    billingPeriod: "2026-03",
    status: "Đã thu",
    items: [
      { name: "Tiền phòng tháng 03/2026", amount: 1800000 },
      { name: "Điện nước khoán", amount: 250000 },
      { name: "Phí dịch vụ & gửi xe", amount: 100000 },
    ],
    payment: {
      method: "VietQR",
      paidAt: "2026-03-01 14:22",
      confirmedBy: "Hệ thống VietQR Đối soát tự động",
      receiptNumber: "VQR-994821",
    },
  },
  {
    id: "INV-2026-03-003",
    tenantId: "T-1003",
    tenant: "Lê Hoàng Long",
    room: "102",
    bed: "G01",
    amount: 2050000,
    due: "2026-03-05",
    billingPeriod: "2026-03",
    status: "Nợ",
    items: [
      { name: "Tiền phòng tháng 03/2026", amount: 1800000 },
      { name: "Điện nước sinh hoạt", amount: 250000 },
    ],
  },
  {
    id: "INV-2026-03-004",
    tenantId: "T-2001",
    tenant: "Phạm Thùy Linh",
    room: "201",
    bed: "G01",
    amount: 2300000,
    due: "2026-03-05",
    billingPeriod: "2026-03",
    status: "Đã thu",
    items: [
      { name: "Tiền phòng tháng 03/2026", amount: 1950000 },
      { name: "Điện nước khoán", amount: 250000 },
      { name: "Gửi xe máy", amount: 100000 },
    ],
    payment: {
      method: "Tiền mặt",
      paidAt: "2026-03-01 10:00",
      confirmedBy: "Lê Thị Quản Lý",
      receiptNumber: "TM-00109",
    },
  },
  {
    id: "INV-2026-03-005",
    tenantId: "T-2002",
    tenant: "Đỗ Mai Hương",
    room: "201",
    bed: "G02",
    amount: 2200000,
    due: "2026-03-05",
    billingPeriod: "2026-03",
    status: "Nợ",
    items: [
      { name: "Tiền phòng tháng 03/2026", amount: 1950000 },
      { name: "Điện nước", amount: 250000 },
    ],
  },
  {
    id: "INV-2026-03-006",
    tenantId: "T-1004",
    tenant: "Đặng Tiến Dũng",
    room: "301",
    bed: "G01",
    amount: 1950000,
    due: "2026-03-05",
    billingPeriod: "2026-03",
    status: "Chờ xác nhận",
    items: [
      { name: "Tiền phòng tháng 03/2026", amount: 1600000 },
      { name: "Điện nước khoán", amount: 250000 },
      { name: "Gửi xe máy", amount: 100000 },
    ],
    payment: {
      method: "VietQR",
      proofUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80",
      proofUploadedAt: "2026-03-02 11:30",
    },
  },
];

export const initialTickets: Ticket[] = [
  {
    id: "SC-1049",
    room: "401",
    bed: "G01",
    category: "Điện nước",
    title: "Rò rỉ nước dưới bồn rửa mặt",
    description: "Nước bị nhỏ giọt liên tục dưới ống xả bồn rửa, đã đặt xô hứng tạm.",
    reporter: "Ngô Mỹ Duyên",
    phone: "0901234567",
    reporterTenantId: "T-2005",
    createdAt: "2026-03-02 08:30",
    status: "Mới giao",
    priority: "Khẩn cấp",
    assignee: "Võ Văn Thịnh",
    assigneeStaffId: "tech-1",
  },
  {
    id: "SC-1047",
    room: "201",
    bed: "G02",
    category: "Điều hòa",
    title: "Điều hòa không làm lạnh",
    description: "Máy bật 18 độ nhưng chỉ thổi gió thường, quạt cục nóng chạy yếu.",
    reporter: "Đỗ Mai Hương",
    phone: "0945678901",
    reporterTenantId: "T-2002",
    createdAt: "2026-03-01 16:45",
    status: "Đang xử lý",
    priority: "Cao",
    assignee: "Võ Văn Thịnh",
    assigneeStaffId: "tech-1",
    materials: [
      { name: "Gas nạp R32 (bổ sung)", unitPrice: 250000, quantity: 1 },
      { name: "Tụ quạt điều hòa 3.5uF", unitPrice: 120000, quantity: 1 },
    ],
    parts: [
      { name: "Gas nạp R32 (bổ sung)", unitPrice: 250000, quantity: 1 },
      { name: "Tụ quạt điều hòa 3.5uF", unitPrice: 120000, quantity: 1 },
    ],
    cost: 370000,
  },
  {
    id: "SC-1041",
    room: "101",
    bed: "G01",
    category: "Điện",
    title: "Thay bóng đèn LED hành lang",
    description: "Bóng đèn tuýp LED 1.2m bị nhấp nháy rồi tắt hẳn.",
    reporter: "Nguyễn Văn An",
    phone: "0903123456",
    reporterTenantId: "T-1001",
    createdAt: "2026-02-28 14:10",
    status: "Hoàn thành",
    priority: "Trung bình",
    assignee: "Võ Văn Thịnh",
    assigneeStaffId: "tech-1",
    materials: [{ name: "Bóng LED Rạng Đông 18W", unitPrice: 85000, quantity: 1 }],
    parts: [{ name: "Bóng LED Rạng Đông 18W", unitPrice: 85000, quantity: 1 }],
    cost: 85000,
    resolution: "Đã thay mới bóng đèn LED 18W, kiểm tra chấn lưu ổn định.",
    completedAt: "2026-02-28 16:00",
  },
];

export const initialVehicles: TenantVehicle[] = [
  {
    id: "VEH-001",
    tenantId: "T-1001",
    tenantName: "Nguyễn Văn An",
    room: "101",
    plate: "29B1-889.92",
    brand: "Honda Wave Alpha",
    type: "Xe máy",
    cardCode: "TX-1042",
    status: "ACTIVE",
    registeredAt: "2025-09-02",
  },
  {
    id: "VEH-002",
    tenantId: "T-1002",
    tenantName: "Trần Minh Quân",
    room: "101",
    plate: "59X3-123.45",
    brand: "Yamaha Sirius",
    type: "Xe máy",
    cardCode: "TX-1043",
    status: "ACTIVE",
    registeredAt: "2025-09-02",
  },
  {
    id: "VEH-003",
    tenantId: "T-2001",
    tenantName: "Phạm Thùy Linh",
    room: "201",
    plate: "59T1-998.11",
    brand: "Honda Vision",
    type: "Xe máy",
    cardCode: "TX-2081",
    status: "ACTIVE",
    registeredAt: "2025-09-05",
  },
  {
    id: "VEH-004",
    tenantId: "T-1004",
    tenantName: "Đặng Tiến Dũng",
    room: "301",
    plate: "43C1-456.78",
    brand: "VinFast Evo 200",
    type: "Xe máy điện",
    cardCode: "TX-3012",
    status: "ACTIVE",
    registeredAt: "2025-09-03",
  },
];

export const initialViolations: PersonalViolation[] = [
  {
    id: "VP-2026-001",
    tenantId: "T-1003",
    tenantName: "Lê Hoàng Long",
    room: "102",
    ruleCode: "R-02",
    ruleTitle: "Gây ồn ào sau 23h00",
    penaltyAmount: 150000,
    issuedAt: "2026-02-15 23:45",
    billedPeriod: "2026-03",
    notes: "Mở nhạc lớn sau 23h, bảo vệ nhắc nhở 2 lần.",
  },
  {
    id: "VP-2026-002",
    tenantId: "T-1005",
    tenantName: "Bùi Quốc Huy",
    room: "301",
    ruleCode: "R-08",
    ruleTitle: "Hút thuốc không đúng nơi quy định",
    penaltyAmount: 200000,
    issuedAt: "2026-02-20 18:20",
    billedPeriod: "2026-03",
    notes: "Hút thuốc tại cầu thang thoát hiểm tầng 3.",
  },
];

export const initialFacilityExpenses: FacilityExpense[] = [
  {
    id: "EXP-01",
    period: "2026-03",
    category: "Lương nhân viên",
    description: "Chi trả lương nhân viên bảo vệ & vệ sinh ca tháng 03 (nhập ngoài hệ thống)",
    amount: 14500000,
    paidAt: "2026-03-01",
    recipient: "Tổ bảo vệ & tạp vụ",
  },
  {
    id: "EXP-02",
    period: "2026-03",
    category: "Tiện ích tòa nhà",
    description: "Cước Internet cáp quang Viettel tốc độ cao tháng 03",
    amount: 1800000,
    paidAt: "2026-03-02",
    recipient: "Tập đoàn Viettel",
  },
];

export const initialNotices: Notice[] = [
  {
    id: "n1",
    title: "Phát hành hóa đơn kỳ tháng 03/2026",
    body: "Hóa đơn tiền phòng & dịch vụ kỳ tháng 03 đã được gửi, hạn nộp ngày 05/03.",
    time: "2 ngày trước",
    tone: "brand",
    read: false,
  },
  {
    id: "n2",
    title: "Bảo trì hệ thống máy bơm nước",
    body: "Tòa nhà sẽ tạm ngưng cấp nước sinh hoạt từ 13:00 - 15:00 ngày mai.",
    time: "Hôm qua",
    tone: "warning",
    read: false,
  },
];

export const initialTechnicians: TechnicianStaff[] = [
  {
    id: "tech-1",
    fullName: "Võ Văn Thịnh",
    email: "technician@gmail.com",
    phone: "0908889999",
    specialty: "Điện nước, Điều hòa, Thiết bị gia dụng",
    status: "Đang trực",
    activeTickets: 2,
  },
  {
    id: "tech-2",
    fullName: "Nguyễn Văn Hùng",
    email: "hungnv@ktxhub.vn",
    phone: "0907778888",
    specialty: "Mộc, Khóa cửa, Thiết bị vệ sinh",
    status: "Đang trực",
    activeTickets: 0,
  },
];

export const DEMO_DASHBOARD_DATA = {
  occupancyByTower: [
    { tower: "Tòa A", totalBeds: 24, occupied: 21, rate: 87.5 },
    { tower: "Tòa B", totalBeds: 14, occupied: 11, rate: 78.6 },
  ],
  revenueByService: [
    { name: "Tiền thuê phòng", percent: 78, amount: 22800000 },
    { name: "Điện nước khoán", percent: 14, amount: 4100000 },
    { name: "Gửi xe máy", percent: 5, amount: 1450000 },
    { name: "Phụ thu vi phạm", percent: 3, amount: 850000 },
  ],
  monthlyFinances12M: [
    { month: "T04/25", revenue: 24500000, expense: 14200000 },
    { month: "T05/25", revenue: 25800000, expense: 15100000 },
    { month: "T06/25", revenue: 27100000, expense: 16400000 },
    { month: "T07/25", revenue: 26500000, expense: 15800000 },
    { month: "T08/25", revenue: 28900000, expense: 16900000 },
    { month: "T09/25", revenue: 29500000, expense: 17200000 },
    { month: "T10/25", revenue: 28400000, expense: 16800000 },
    { month: "T11/25", revenue: 29100000, expense: 17400000 },
    { month: "T12/25", revenue: 29800000, expense: 18100000 },
    { month: "T01/26", revenue: 27500000, expense: 16500000 },
    { month: "T02/26", revenue: 26800000, expense: 16000000 },
    { month: "T03/26", revenue: 29200000, expense: 16300000 },
  ],
  topViolations: [
    { title: "Gây ồn ào sau 23h00", count: 8 },
    { title: "Hút thuốc không đúng nơi quy định", count: 5 },
    { title: "Để xe sai vị trí", count: 4 },
    { title: "Sử dụng bếp điện sai quy định", count: 2 },
    { title: "Không phân loại rác", count: 2 },
  ],
};

/* ================= LOCALSTORAGE REACTIVE MOCK STORE ================= */

export interface MockSnapshot {
  rooms: RoomRecord[];
  tenants: TenantRecord[];
  contracts: ContractRecord[];
  invoices: Invoice[];
  tickets: Ticket[];
  vehicles: TenantVehicle[];
  vehicleRequests: VehicleChangeRequest[];
  violations: PersonalViolation[];
  expenses: FacilityExpense[];
  notices: Notice[];
  technicians: TechnicianStaff[];
}

const STORAGE_KEY = "dorm_fe_snapshot_v1";

class MockStore {
  private snapshot: MockSnapshot;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.snapshot = this.load();
  }

  private load(): MockSnapshot {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.rooms) && Array.isArray(parsed.tenants)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    const fresh: MockSnapshot = {
      rooms: initialRooms,
      tenants: initialTenants,
      contracts: initialContracts,
      invoices: initialInvoices,
      tickets: initialTickets,
      vehicles: initialVehicles,
      vehicleRequests: [],
      violations: initialViolations,
      expenses: initialFacilityExpenses,
      notices: initialNotices,
      technicians: initialTechnicians,
    };
    this.save(fresh);
    return fresh;
  }

  private save(snap: MockSnapshot) {
    this.snapshot = snap;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
    } catch {
      // ignore
    }
    this.listeners.forEach((l) => l());
  }

  public getSnapshot(): MockSnapshot {
    return this.snapshot;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public mutate(updater: (draft: MockSnapshot) => void) {
    const draft: MockSnapshot = JSON.parse(JSON.stringify(this.snapshot));
    updater(draft);
    this.save(draft);
  }
}

export const mockStore = new MockStore();

/* ================= BUSINESS DOMAIN FUNCTIONS ================= */

export function isSlotAvailable(room: RoomRecord, bedId: string): boolean {
  const slot = room.slots.find((s) => s.id === bedId);
  return !!slot && slot.status === "Trống sẵn sàng";
}

export function calculateFinancialSummary(period: string): FinancialSummary {
  const snap = mockStore.getSnapshot();
  const invoicesInPeriod = snap.invoices.filter((i) => i.billingPeriod === period);

  const collected = invoicesInPeriod
    .filter((i) => i.status === "Đã thu")
    .reduce((sum, i) => sum + i.amount, 0);

  const debt = invoicesInPeriod
    .filter((i) => i.status === "Nợ" || i.status === "Chờ xác nhận")
    .reduce((sum, i) => sum + i.amount, 0);

  let roomRev = 0;
  let serviceRev = 0;
  invoicesInPeriod.forEach((inv) => {
    inv.items.forEach((item) => {
      if (item.name.toLowerCase().includes("tiền phòng")) {
        roomRev += item.amount;
      } else {
        serviceRev += item.amount;
      }
    });
  });

  const penaltyRev = snap.violations
    .filter((v) => v.billedPeriod === period)
    .reduce((sum, v) => sum + v.penaltyAmount, 0);

  const repairExp = snap.tickets
    .filter((t) => t.status === "Hoàn thành" && t.completedAt && t.completedAt.startsWith(period))
    .reduce((sum, t) => sum + (t.cost || 0), 0);

  const operatingExp = snap.expenses
    .filter((e) => e.period === period)
    .reduce((sum, e) => sum + e.amount, 0);

  const estimatedNetProfit = collected - (repairExp + operatingExp);

  return {
    period,
    roomRevenue: roomRev,
    serviceRevenue: serviceRev,
    penaltyRevenue: penaltyRev,
    collectedRevenue: collected,
    debtRevenue: debt,
    repairExpenses: repairExp,
    operatingExpenses: operatingExp,
    estimatedNetProfit,
  };
}

export function invoicesForTenant(
  invoices: Invoice[],
  tenantId: string,
  contracts: ContractRecord[]
): Invoice[] {
  const activeContract = contracts.find((c) => c.tenantId === tenantId && c.status !== "Đã thanh lý");
  return invoices.filter((i) => {
    if (i.tenantId === tenantId) return true;
    if (activeContract && i.room === activeContract.room && i.bed === activeContract.bed) return true;
    return false;
  });
}

export function onboardTenant(data: {
  name: string;
  gender: "Nam" | "Nữ";
  cccd: string;
  phone: string;
  email: string;
  school: string;
  roomId: string;
  bedId: string;
  startDate: string;
  endDate: string;
  deposit: number;
}): { tenantId: string; contractId: string; invoiceId: string } {
  const snap = mockStore.getSnapshot();
  const room = snap.rooms.find((r) => r.id === data.roomId);
  if (!room) throw new Error("Không tìm thấy phòng đã chọn.");
  if (room.gender !== data.gender) {
    throw new Error(`Phòng ${room.code} dành cho ${room.gender}, không thể xếp người thuê ${data.gender}.`);
  }
  const slot = room.slots.find((s) => s.id === data.bedId);
  if (!slot || slot.status !== "Trống sẵn sàng") {
    throw new Error("Giường đã có người ở hoặc đang bảo trì.");
  }

  const tenantId = `T-${Date.now().toString().slice(-4)}`;
  const contractId = `HD-${data.startDate.slice(0, 7)}-${tenantId.slice(-3)}`;
  const invoiceId = `INV-${data.startDate.slice(0, 7)}-${tenantId.slice(-3)}`;
  const bedRent = room.basePrice ?? room.pricePerBed ?? 1500000;

  mockStore.mutate((draft) => {
    // 1. Update room bed slot
    const targetRoom = draft.rooms.find((r) => r.id === data.roomId);
    if (targetRoom) {
      const targetSlot = targetRoom.slots.find((s) => s.id === data.bedId);
      if (targetSlot) {
        targetSlot.status = "Đang ở";
        targetSlot.tenantId = tenantId;
        targetSlot.tenantName = data.name;
      }
    }

    // 2. Add tenant
    draft.tenants.unshift({
      id: tenantId,
      name: data.name,
      gender: data.gender,
      cccd: data.cccd,
      phone: data.phone,
      email: data.email,
      school: data.school,
      room: room.code,
      bed: data.bedId,
      start: data.startDate,
      joinedDate: data.startDate,
      end: data.endDate,
      deposit: data.deposit,
      status: "Đang thuê",
    });

    // 3. Add contract
    draft.contracts.unshift({
      id: contractId,
      tenantId,
      tenantName: data.name,
      room: room.code,
      bed: data.bedId,
      startDate: data.startDate,
      endDate: data.endDate,
      rent: bedRent,
      deposit: data.deposit,
      status: "Còn hiệu lực",
      addenda: [],
      appendixes: [],
    });

    // 4. Add deposit & first month invoice
    draft.invoices.unshift({
      id: invoiceId,
      contractId,
      tenantId,
      tenant: data.name,
      tenantName: data.name,
      room: room.code,
      bed: data.bedId,
      amount: bedRent + data.deposit,
      due: data.startDate,
      billingPeriod: data.startDate.slice(0, 7),
      status: "Nợ",
      items: [
        { name: `Tiền phòng tháng đầu (${data.startDate.slice(0, 7)})`, amount: bedRent },
        { name: "Tiền đặt cọc giữ chỗ", amount: data.deposit },
      ],
    });
  });

  return { tenantId, contractId, invoiceId };
}

export function renewContract(contractId: string, newEndDate: string, note?: string) {
  mockStore.mutate((draft) => {
    const contract = draft.contracts.find((c) => c.id === contractId);
    if (!contract) return;
    contract.endDate = newEndDate;
    contract.status = "Còn hiệu lực";
    const addendum = {
      id: `PL-${Date.now().toString().slice(-4)}`,
      signedAt: new Date().toISOString().slice(0, 10),
      note: note || `Gia hạn hợp đồng đến ngày ${newEndDate}`,
      newRent: contract.rent,
    };
    if (!contract.addenda) contract.addenda = [];
    contract.addenda.push(addendum);
    contract.appendixes = contract.addenda;

    const tenant = draft.tenants.find((t) => t.id === contract.tenantId);
    if (tenant) {
      tenant.end = newEndDate;
      tenant.status = "Đang thuê";
    }
  });
}

export function checkoutContract(
  contractId: string,
  arg2: "Trống sẵn sàng" | "Đang bảo dưỡng" | number = "Trống sẵn sàng",
  arg3?: string,
  arg4: "Trống sẵn sàng" | "Đang bảo dưỡng" = "Trống sẵn sàng"
) {
  let bedHandoverStatus: "Trống sẵn sàng" | "Đang bảo dưỡng" = "Trống sẵn sàng";
  let deductions = 0;
  let deductionReason: string | undefined = undefined;

  if (typeof arg2 === "number") {
    deductions = arg2;
    deductionReason = arg3;
    if (arg4) bedHandoverStatus = arg4;
  } else if (typeof arg2 === "string") {
    bedHandoverStatus = arg2 as "Trống sẵn sàng" | "Đang bảo dưỡng";
    if (typeof arg3 === "number") {
      deductions = arg3;
    }
  }

  mockStore.mutate((draft) => {
    const contract = draft.contracts.find((c) => c.id === contractId);
    if (!contract) return;
    contract.status = "Đã thanh lý";
    const refund = Math.max(0, contract.deposit - deductions);
    contract.settlement = {
      deductions,
      deductionReason,
      refundAmount: refund,
      settledAt: new Date().toISOString().slice(0, 10),
    };

    const tenant = draft.tenants.find((t) => t.id === contract.tenantId);
    if (tenant) {
      tenant.status = "Đã trả phòng";
    }

    // Revoke physical vehicle cards
    draft.vehicles.forEach((v) => {
      if (v.tenantId === contract.tenantId) {
        v.status = "REVOKED";
      }
    });

    // Update room bed slot
    const room = draft.rooms.find((r) => r.code === contract.room);
    if (room) {
      const slot = room.slots.find((s) => s.id === contract.bed);
      if (slot) {
        slot.status = bedHandoverStatus;
        slot.tenantId = undefined;
        slot.tenantName = undefined;
      }
    }
  });
}

export function confirmCashPayment(invoiceId: string, confirmedByOrNote: string = "Quản lý") {
  mockStore.mutate((draft) => {
    const inv = draft.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    inv.status = "Đã thu";
    inv.paidAt = now;
    inv.cashNote = confirmedByOrNote;
    inv.payment = {
      method: "Tiền mặt",
      paidAt: now,
      confirmedBy: confirmedByOrNote,
      note: confirmedByOrNote,
      receiptNumber: `TM-${Date.now().toString().slice(-5)}`,
    };
  });
}

export function submitInvoiceProof(invoiceId: string, proofUrl: string) {
  mockStore.mutate((draft) => {
    const inv = draft.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    inv.status = "Chờ xác nhận";
    inv.paymentProofUrl = proofUrl;
    inv.payment = {
      method: "VietQR",
      proofUrl,
      proofUploadedAt: now,
    };
  });
}

export function confirmInvoiceProof(invoiceId: string, confirmedBy: string = "Quản lý") {
  mockStore.mutate((draft) => {
    const inv = draft.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    inv.status = "Đã thu";
    inv.paidAt = now;
    if (inv.payment) {
      inv.payment.paidAt = now;
      inv.payment.confirmedBy = confirmedBy;
      inv.payment.receiptNumber = `VQR-${Date.now().toString().slice(-6)}`;
    } else {
      inv.payment = {
        method: "VietQR",
        paidAt: now,
        confirmedBy,
        receiptNumber: `VQR-${Date.now().toString().slice(-6)}`,
      };
    }
  });
}

export function rejectInvoiceProof(invoiceId: string) {
  mockStore.mutate((draft) => {
    const inv = draft.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    inv.status = "Nợ";
    inv.payment = undefined;
  });
}

export function issueBatchInvoices(period: string): Invoice[] {
  const created: Invoice[] = [];

  mockStore.mutate((draft) => {
    draft.contracts.forEach((contract) => {
      if (contract.status === "Đã thanh lý") return;
      const exists = draft.invoices.some(
        (i) => i.tenantId === contract.tenantId && i.billingPeriod === period
      );
      if (exists) return;

      const [y, m] = period.split("-").map(Number);
      const nextMonth = m === 12 ? 1 : m + 1;
      const nextYear = m === 12 ? y + 1 : y;
      const due = `${nextYear}-${String(nextMonth).padStart(2, "0")}-05`;

      const newInv: Invoice = {
        id: `INV-${period}-${contract.tenantId.replace("T-", "")}`,
        contractId: contract.id,
        tenantId: contract.tenantId,
        tenant: contract.tenantName,
        tenantName: contract.tenantName,
        room: contract.room,
        bed: contract.bed,
        amount: contract.rent + 250000 + 100000,
        due,
        billingPeriod: period,
        status: "Nợ",
        items: [
          { name: `Tiền phòng kỳ ${period}`, amount: contract.rent },
          { name: "Điện nước sinh hoạt khoán", amount: 250000 },
          { name: "Dịch vụ & gửi xe", amount: 100000 },
        ],
      };
      draft.invoices.unshift(newInv);
      created.push(newInv);
    });
  });

  return created;
}

export function createRoom(roomData: Omit<RoomRecord, "id" | "slots" | "status">) {
  mockStore.mutate((draft) => {
    const newId = `r${Date.now().toString().slice(-4)}`;
    const slots = Array.from({ length: roomData.capacity }).map((_, idx) => ({
      id: `G0${idx + 1}`,
      label: `Giường ${idx + 1}`,
      status: "Trống sẵn sàng" as BedStatus,
    }));
    draft.rooms.push({
      ...roomData,
      id: newId,
      status: "active",
      slots,
    });
  });
}

export function updateRoom(roomId: string, patch: Partial<RoomRecord>) {
  mockStore.mutate((draft) => {
    const room = draft.rooms.find((r) => r.id === roomId);
    if (!room) return;
    Object.assign(room, patch);
  });
}

export function archiveRoom(roomId: string) {
  mockStore.mutate((draft) => {
    const room = draft.rooms.find((r) => r.id === roomId);
    if (!room) return;
    const hasOccupant = room.slots.some((s) => s.status === "Đang ở");
    if (hasOccupant) throw new Error("Không thể lưu trữ phòng đang có người ở!");
    room.status = "archived";
  });
}

export function restoreRoom(roomId: string) {
  mockStore.mutate((draft) => {
    const room = draft.rooms.find((r) => r.id === roomId);
    if (!room) return;
    room.status = "active";
  });
}

export function deleteMistakenRoom(roomId: string) {
  mockStore.mutate((draft) => {
    const room = draft.rooms.find((r) => r.id === roomId);
    if (!room) return;
    const hadOccupant = draft.contracts.some((c) => c.room === room.code);
    if (hadOccupant) throw new Error("Chỉ được xóa phòng tạo nhầm chưa từng có người thuê.");
    draft.rooms = draft.rooms.filter((r) => r.id !== roomId);
  });
}

export function updateBedStatus(roomId: string, bedId: string, newStatus: BedStatus) {
  mockStore.mutate((draft) => {
    const room = draft.rooms.find((r) => r.id === roomId);
    if (!room) return;
    const slot = room.slots.find((s) => s.id === bedId);
    if (!slot) return;
    if (slot.status === "Đang ở" && newStatus !== "Đang ở") {
      throw new Error("Giường đang có người ở. Vui lòng thực hiện trả phòng trước khi đổi trạng thái.");
    }
    slot.status = newStatus;
  });
}

export function registerVehicle(data: {
  tenantId: string;
  tenantName: string;
  room: string;
  plate: string;
  brand: string;
  type: string;
}) {
  mockStore.mutate((draft) => {
    const id = `VEH-${Date.now().toString().slice(-4)}`;
    draft.vehicles.unshift({
      ...data,
      id,
      status: "PENDING",
      registeredAt: new Date().toISOString().slice(0, 10),
    });
  });
}

export function issueVehicleCard(vehicleId: string, cardCode: string) {
  mockStore.mutate((draft) => {
    const v = draft.vehicles.find((x) => x.id === vehicleId);
    if (!v) return;
    v.status = "ACTIVE";
    v.cardCode = cardCode;
  });
}

export function rejectVehicle(vehicleId: string, reason: string) {
  mockStore.mutate((draft) => {
    const v = draft.vehicles.find((x) => x.id === vehicleId);
    if (!v) return;
    v.status = "REJECTED";
    v.rejectReason = reason;
  });
}

export function requestVehicleChange(data: {
  tenantId: string;
  tenantName: string;
  room: string;
  oldVehicleId: string;
  oldPlate: string;
  cardCode: string;
  newVehicle: { plate: string; brand: string; type: string };
  reason: string;
}) {
  mockStore.mutate((draft) => {
    const req: VehicleChangeRequest = {
      id: `CR-${Date.now().toString().slice(-4)}`,
      ...data,
      status: "PENDING",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    draft.vehicleRequests.unshift(req);
  });
}

export function approveVehicleChange(requestId: string) {
  mockStore.mutate((draft) => {
    const req = draft.vehicleRequests.find((r) => r.id === requestId);
    if (!req) return;
    req.status = "APPROVED";
    const v = draft.vehicles.find((x) => x.id === req.oldVehicleId);
    if (v) {
      v.plate = req.newVehicle.plate;
      v.brand = req.newVehicle.brand;
      v.type = req.newVehicle.type;
    }
  });
}

export function createTicket(ticketInput: {
  room: string;
  bed?: string;
  category: string;
  title: string;
  description: string;
  reporter: string;
  phone: string;
  reporterTenantId?: string;
  priority?: "Khẩn cấp" | "Cao" | "Trung bình" | "Thấp";
}): Ticket {
  let created: Ticket | null = null;
  mockStore.mutate((draft) => {
    const id = `SC-${Date.now().toString().slice(-4)}`;
    const ticket: Ticket = {
      id,
      ...ticketInput,
      createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
      status: "Mới giao",
      priority: ticketInput.priority || "Trung bình",
    };
    draft.tickets.unshift(ticket);
    created = ticket;
  });
  return created!;
}

export function updateTicket(ticketId: string, patch: Partial<Ticket>) {
  mockStore.mutate((draft) => {
    const ticket = draft.tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    Object.assign(ticket, patch);
  });
}

export function createViolation(data: Omit<PersonalViolation, "id" | "issuedAt">) {
  mockStore.mutate((draft) => {
    const id = `VP-${Date.now().toString().slice(-4)}`;
    draft.violations.unshift({
      ...data,
      id,
      issuedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    });
  });
}

export function createExpense(data: Omit<FacilityExpense, "id" | "paidAt">) {
  mockStore.mutate((draft) => {
    const id = `EXP-${Date.now().toString().slice(-4)}`;
    draft.expenses.unshift({
      ...data,
      id,
      paidAt: new Date().toISOString().slice(0, 10),
    });
  });
}

export function exportToCsv(filename: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent =
    "\uFEFF" +
    [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map((h) => {
            const val = row[h] !== undefined ? String(row[h]).replace(/"/g, '""') : "";
            return `"${val}"`;
          })
          .join(",")
      ),
    ].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

