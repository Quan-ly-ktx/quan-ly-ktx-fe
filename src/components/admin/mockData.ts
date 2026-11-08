import type {
  ActivityItem,
  AdminProfile,
  Contract,
  FloorOccupancy,
  Invoice,
  MaintenanceTicket,
  RevenuePoint,
  Room,
  Student,
} from './types';

export const ADMIN_PROFILE: AdminProfile = {
  name: 'Trần Quản Lý',
  email: 'admin@gmail.com',
  avatar: 'TQ',
  role: 'Quản Trị Viên',
};

export const BUILDINGS = ['Tòa A', 'Tòa B'];

export const ROOMS: Room[] = [
  { id: 'r1', code: 'P.101', building: 'Tòa A', floor: 1, type: '4 giường', gender: 'Nữ', pricePerMonth: 1600000, totalBeds: 4, occupiedBeds: 4, amenities: ['Điều hòa', 'Nóng lạnh', 'Tủ sắt'], status: 'full' },
  { id: 'r2', code: 'P.102', building: 'Tòa A', floor: 1, type: '6 giường', gender: 'Nữ', pricePerMonth: 1400000, totalBeds: 6, occupiedBeds: 4, amenities: ['Điều hòa', 'Tủ sắt'], status: 'occupied' },
  { id: 'r3', code: 'P.103', building: 'Tòa A', floor: 1, type: '4 giường', gender: 'Nam', pricePerMonth: 1500000, totalBeds: 4, occupiedBeds: 1, amenities: ['Quạt', 'Tủ sắt'], status: 'occupied' },
  { id: 'r4', code: 'P.201', building: 'Tòa A', floor: 2, type: '6 giường', gender: 'Nam', pricePerMonth: 1400000, totalBeds: 6, occupiedBeds: 2, amenities: ['Điều hòa', 'Ban công'], status: 'occupied' },
  { id: 'r5', code: 'P.202', building: 'Tòa A', floor: 2, type: '8 giường', gender: 'Nam', pricePerMonth: 1100000, totalBeds: 8, occupiedBeds: 0, amenities: ['Quạt', 'Tủ sắt'], status: 'maintenance' },
  { id: 'r6', code: 'P.203', building: 'Tòa A', floor: 2, type: '4 giường', gender: 'Nam', pricePerMonth: 1600000, totalBeds: 4, occupiedBeds: 0, amenities: ['Điều hòa', 'Nóng lạnh'], status: 'available' },
  { id: 'r7', code: 'P.204', building: 'Tòa A', floor: 2, type: '4 giường', gender: 'Nam', pricePerMonth: 1500000, totalBeds: 4, occupiedBeds: 3, amenities: ['Điều hòa', 'Bàn học'], status: 'occupied' },
  { id: 'r8', code: 'P.205', building: 'Tòa A', floor: 2, type: '6 giường', gender: 'Nam', pricePerMonth: 1400000, totalBeds: 6, occupiedBeds: 5, amenities: ['Điều hòa', 'Tủ sắt'], status: 'occupied' },
  { id: 'r9', code: 'P.301', building: 'Tòa A', floor: 3, type: '6 giường', gender: 'Nữ', pricePerMonth: 1500000, totalBeds: 6, occupiedBeds: 5, amenities: ['Điều hòa', 'Nóng lạnh', 'Tủ lạnh'], status: 'occupied' },
  { id: 'r10', code: 'P.302', building: 'Tòa A', floor: 3, type: '6 giường', gender: 'Nam', pricePerMonth: 1500000, totalBeds: 6, occupiedBeds: 4, amenities: ['Điều hòa', 'Nóng lạnh', 'Bàn học'], status: 'occupied' },
  { id: 'r11', code: 'P.303', building: 'Tòa A', floor: 3, type: '4 giường', gender: 'Nam', pricePerMonth: 1700000, totalBeds: 4, occupiedBeds: 0, amenities: ['Điều hòa', 'Ban công', 'Nóng lạnh'], status: 'available' },
  { id: 'r12', code: 'P.304', building: 'Tòa A', floor: 3, type: '6 giường', gender: 'Nam', pricePerMonth: 1400000, totalBeds: 6, occupiedBeds: 0, amenities: ['Quạt', 'Tủ sắt'], status: 'maintenance' },
  { id: 'r13', code: 'P.401', building: 'Tòa B', floor: 4, type: '4 giường', gender: 'Nam', pricePerMonth: 1500000, totalBeds: 4, occupiedBeds: 2, amenities: ['Điều hòa', 'Nóng lạnh'], status: 'occupied' },
  { id: 'r14', code: 'P.105', building: 'Tòa A', floor: 1, type: '4 giường', gender: 'Nữ', pricePerMonth: 1600000, totalBeds: 4, occupiedBeds: 3, amenities: ['Điều hòa', 'Nóng lạnh', 'Tủ sắt'], status: 'occupied' },
  { id: 'r15', code: 'P.210', building: 'Tòa B', floor: 2, type: '4 giường', gender: 'Nữ', pricePerMonth: 1600000, totalBeds: 4, occupiedBeds: 2, amenities: ['Điều hòa', 'Ban công'], status: 'occupied' },
  { id: 'r16', code: 'P.312', building: 'Tòa B', floor: 3, type: '8 giường', gender: 'Nam', pricePerMonth: 1100000, totalBeds: 8, occupiedBeds: 0, amenities: ['Quạt', 'Tủ sắt'], status: 'available' },
];

export const STUDENTS: Student[] = [
  {
    id: 's1', mssv: '2021001', name: 'Nguyễn Văn Nam', gender: 'Nam', dateOfBirth: '12/03/2003',
    phone: '0912 345 678', email: 'nam.nv2021001@sis.hust.edu.vn', cccd: '079205088296',
    university: 'ĐH Bách Khoa Hà Nội', faculty: 'Khoa học máy tính', roomBed: 'P.302 - G01',
    contractEnd: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active',
    emergencyContact: { name: 'Nguyễn Văn Hùng (Bố)', phone: '0903 456 789', address: 'Xã Tân Triều, Huyện Thanh Trì, Hà Nội' },
  },
  {
    id: 's2', mssv: '2021045', name: 'Trần Thị Thảo', gender: 'Nữ', dateOfBirth: '28/07/2003',
    phone: '0987 654 321', email: 'tranthithao@gmail.com', cccd: '079203096215',
    university: 'ĐH Kinh tế Quốc dân', faculty: 'Kinh tế đối ngoại', roomBed: 'P.102 - G04',
    contractEnd: '15/01/2027', monthlyRent: 1400000, deposit: 1400000, status: 'expiring',
    emergencyContact: { name: 'Trần Văn Long (Bố)', phone: '0912 334 556', address: 'Quận Tân Phú, TP.HCM' },
  },
  {
    id: 's3', mssv: '2020888', name: 'Lê Minh Tuấn', gender: 'Nam', dateOfBirth: '05/11/2002',
    phone: '0903 112 233', email: 'leminhtuan@gmail.com', cccd: '079204104134',
    university: 'ĐH Bách Khoa Hà Nội', faculty: 'Điện tử viễn thông', roomBed: 'P.302 - G04',
    contractEnd: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active',
    emergencyContact: { name: 'Lê Văn Phúc (Bố)', phone: '0934 778 990', address: 'Huyện Bình Chánh, TP.HCM' },
  },
  {
    id: 's4', mssv: '2019999', name: 'Hoàng Anh Quân', gender: 'Nam', dateOfBirth: '19/09/2001',
    phone: '0933 445 566', email: 'hoanganhquan@gmail.com', cccd: '079205112053',
    university: 'ĐH Xây dựng Hà Nội', faculty: 'Kiến trúc', roomBed: '—',
    contractEnd: '31/08/2026', monthlyRent: 1400000, deposit: 1400000, status: 'checked_out',
    emergencyContact: { name: 'Hoàng Văn Sơn (Bố)', phone: '0977 665 544', address: 'Quận 8, TP.HCM' },
  },
  {
    id: 's5', mssv: '2022013', name: 'Phạm Ngọc Linh', gender: 'Nữ', dateOfBirth: '02/02/2004',
    phone: '0968 220 155', email: 'phamngoclinh@gmail.com', cccd: '079203119972',
    university: 'ĐH Ngoại thương', faculty: 'Quản trị kinh doanh', roomBed: 'P.301 - G05',
    contractEnd: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active',
    emergencyContact: { name: 'Phạm Văn Minh (Bố)', phone: '0901 223 344', address: 'Quận 5, TP.HCM' },
  },
  {
    id: 's6', mssv: '2021077', name: 'Nguyễn Hoàng Nam', gender: 'Nam', dateOfBirth: '15/06/2003',
    phone: '0987 214 506', email: 'student@gmail.com', cccd: '079203001187',
    university: 'ĐH Bách Khoa TP.HCM', faculty: 'Cơ khí', roomBed: 'P.302 - G02',
    contractEnd: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active',
    emergencyContact: { name: 'Nguyễn Văn Tùng (Bố)', phone: '0918 776 655', address: 'Quận Bình Thạnh, TP.HCM' },
  },
  {
    id: 's7', mssv: '2021102', name: 'Lê Hoàng Nam', gender: 'Nam', dateOfBirth: '21/10/2003',
    phone: '0903 456 118', email: 'lehoangnam@gmail.com', cccd: '079204009106',
    university: 'ĐH Sư phạm Kỹ thuật TP.HCM', faculty: 'Điện - Điện tử', roomBed: 'P.401 - G01',
    contractEnd: '01/03/2027', monthlyRent: 1500000, deposit: 1500000, status: 'expiring',
    emergencyContact: { name: 'Lê Văn Sang (Bố)', phone: '0905 443 322', address: 'TP. Thủ Đức, TP.HCM' },
  },
  {
    id: 's8', mssv: '2022050', name: 'Võ Thị Mai', gender: 'Nữ', dateOfBirth: '09/04/2004',
    phone: '0944 118 902', email: 'vothimai@gmail.com', cccd: '079205040782',
    university: 'ĐH Kinh tế TP.HCM', faculty: 'Tài chính - Ngân hàng', roomBed: 'P.105 - G01',
    contractEnd: '01/09/2027', monthlyRent: 1600000, deposit: 1600000, status: 'active',
    emergencyContact: { name: 'Võ Văn Long (Bố)', phone: '0915 667 889', address: 'Quận Tân Bình, TP.HCM' },
  },
];

export const CONTRACTS: Contract[] = [
  { id: 'HD-2026-P302G01', studentId: 's1', studentName: 'Nguyễn Văn Nam', mssv: '2021001', roomBed: 'P.302 - G01', startDate: '01/09/2026', endDate: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active' },
  { id: 'HD-2026-P102G04', studentId: 's2', studentName: 'Trần Thị Thảo', mssv: '2021045', roomBed: 'P.102 - G04', startDate: '15/01/2026', endDate: '15/01/2027', monthlyRent: 1400000, deposit: 1400000, status: 'expiring' },
  { id: 'HD-2026-P302G04', studentId: 's3', studentName: 'Lê Minh Tuấn', mssv: '2020888', roomBed: 'P.302 - G04', startDate: '01/09/2026', endDate: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active' },
  { id: 'HD-2025-P201G02', studentId: 's4', studentName: 'Hoàng Anh Quân', mssv: '2019999', roomBed: 'P.201 - G02', startDate: '01/09/2025', endDate: '31/08/2026', monthlyRent: 1400000, deposit: 1400000, status: 'terminated' },
  { id: 'HD-2026-P301G05', studentId: 's5', studentName: 'Phạm Ngọc Linh', mssv: '2022013', roomBed: 'P.301 - G05', startDate: '01/09/2026', endDate: '01/09/2027', monthlyRent: 1500000, deposit: 1500000, status: 'active' },
  { id: 'HD-2026-P401G01', studentId: 's7', studentName: 'Lê Hoàng Nam', mssv: '2021102', roomBed: 'P.401 - G01', startDate: '01/09/2026', endDate: '01/03/2027', monthlyRent: 1500000, deposit: 1500000, status: 'expiring' },
];

export const INVOICES: Invoice[] = [
  {
    id: 'INV-2610-001', studentName: 'Nguyễn Văn Nam', mssv: '2021001', roomBed: 'P.302 - G01', month: '10/2026',
    items: [
      { label: 'Tiền phòng tháng 10', amount: 1500000 },
      { label: 'Tiền điện (230 kWh phân bổ)', amount: 161000 },
      { label: 'Tiền nước (12 khối phân bổ)', amount: 48000 },
      { label: 'Dịch vụ (Wifi, rác, vệ sinh)', amount: 80000 },
    ],
    total: 1789000, dueDate: '05/11/2026', status: 'paid', paidAt: '03/11/2026 09:15',
    paymentMemo: 'KTX P302 G01 THANG10',
  },
  {
    id: 'INV-2610-002', studentName: 'Lê Văn Hùng', mssv: '2020999', roomBed: 'P.302 - G02', month: '10/2026',
    items: [
      { label: 'Tiền phòng tháng 10', amount: 1500000 },
      { label: 'Tiền điện (230 kWh phân bổ)', amount: 161000 },
      { label: 'Tiền nước (12 khối phân bổ)', amount: 48000 },
      { label: 'Dịch vụ (Wifi, rác, vệ sinh)', amount: 80000 },
    ],
    total: 1789000, dueDate: '05/11/2026', status: 'overdue', overdueDays: 3,
    paymentMemo: 'KTX P302 G02 THANG10',
  },
  {
    id: 'INV-2610-045', studentName: 'Trần Thị Thảo', mssv: '2021045', roomBed: 'P.102 - G04', month: '10/2026',
    items: [
      { label: 'Tiền phòng tháng 10', amount: 1400000 },
      { label: 'Tiền điện (210 kWh phân bổ)', amount: 147000 },
      { label: 'Tiền nước (10 khối phân bổ)', amount: 40000 },
      { label: 'Dịch vụ (Wifi, rác, vệ sinh)', amount: 63000 },
    ],
    total: 1650000, dueDate: '10/11/2026', status: 'pending',
    paymentMemo: 'KTX P102 G04 THANG10',
  },
  {
    id: 'INV-2610-012', studentName: 'Phạm Đức Anh', mssv: '2021033', roomBed: 'P.103 - G03', month: '10/2026',
    items: [
      { label: 'Tiền phòng tháng 10', amount: 1500000 },
      { label: 'Tiền phạt kỷ luật (mất trật tự quá 23h)', amount: 200000 },
    ],
    total: 1700000, dueDate: '05/11/2026', status: 'overdue', overdueDays: 5,
    paymentMemo: 'KTX P103 G03 THANG10',
  },
  {
    id: 'INV-2610-008', studentName: 'Võ Thị Mai', mssv: '2022050', roomBed: 'P.105 - G01', month: '10/2026',
    items: [
      { label: 'Tiền phòng tháng 10', amount: 1600000 },
      { label: 'Tiền điện (250 kWh phân bổ)', amount: 175000 },
      { label: 'Tiền nước (14 khối phân bổ)', amount: 56000 },
    ],
    total: 1831000, dueDate: '05/11/2026', status: 'paid', paidAt: '04/11/2026 16:40',
    paymentMemo: 'KTX P105 G01 THANG10',
  },
  {
    id: 'INV-2610-021', studentName: 'Phạm Ngọc Linh', mssv: '2022013', roomBed: 'P.301 - G05', month: '10/2026',
    items: [
      { label: 'Tiền phòng tháng 10', amount: 1500000 },
      { label: 'Tiền điện (240 kWh phân bổ)', amount: 168000 },
      { label: 'Tiền nước (11 khối phân bổ)', amount: 44000 },
    ],
    total: 1712000, dueDate: '10/11/2026', status: 'pending',
    paymentMemo: 'KTX P301 G05 THANG10',
  },
];

export const MAINTENANCE_TICKETS: MaintenanceTicket[] = [
  { id: 'TK-102', roomBed: 'P.204 - G02', title: 'Vỡ vòi sen tắm, nước rò', description: 'Vòi sen tắm bị nứt cổ ren, nước phun mạnh làm ngập sàn phòng tắm.', category: 'Điện nước', priority: 'Khẩn cấp', status: 'new', reporter: 'Nguyễn Thu Trang', reporterPhone: '0912 333 444', createdAt: '08:30 06/11/2026', deadline: '06/11/2026 11:30' },
  { id: 'TK-103', roomBed: 'P.302 - Chung', title: 'Hỏng quạt trần kêu to', description: 'Quạt trần phát ra tiếng kêu to khi chạy tốc độ 2 và 3.', category: 'Điện', priority: 'Bình thường', status: 'in_progress', reporter: 'Nguyễn Hoàng Nam', reporterPhone: '0987 214 506', createdAt: '19:40 05/11/2026', assignee: 'Võ Văn Thịnh', deadline: '08/11/2026' },
  { id: 'TK-105', roomBed: 'P.101 - G01', title: 'Cháy bóng đèn bàn học', description: 'Bóng đèn bàn học không sáng, đã thử bóng mới vẫn không được.', category: 'Điện', priority: 'Bình thường', status: 'completed', reporter: 'Võ Thị Mai', reporterPhone: '0944 118 902', createdAt: '14:20 04/11/2026', assignee: 'Lâm Quốc Huy', note: 'Đã thay ổ cắm và bóng LED mới.' },
  { id: 'TK-107', roomBed: 'P.401 - G02', title: 'Rò rỉ nước dưới bồn rửa', description: 'Ống cấp nước dưới bồn rửa bị rỉ liên tục ra sàn nhà vệ sinh.', category: 'Điện nước', priority: 'Khẩn cấp', status: 'assigned', reporter: 'Lê Hoàng Nam', reporterPhone: '0903 456 118', createdAt: '08:20 06/11/2026', assignee: 'Võ Văn Thịnh', deadline: '06/11/2026 12:00' },
  { id: 'TK-109', roomBed: 'P.205 - G01', title: 'Điều hòa không lạnh', description: 'Máy lạnh chạy nhưng chỉ ra gió thường, đã vệ sinh lưới lọc.', category: 'Điều hòa', priority: 'Cao', status: 'new', reporter: 'Trần Quốc Bảo', reporterPhone: '0912 330 779', createdAt: '21:05 05/11/2026', deadline: '07/11/2026 17:00' },
  { id: 'TK-111', roomBed: 'P.103 - G03', title: 'Khóa tủ cá nhân bị kẹt', description: 'Ổ khóa tủ giường G03 không xoay được chìa.', category: 'Nội thất', priority: 'Bình thường', status: 'new', reporter: 'Phạm Đức Anh', reporterPhone: '0935 771 220', createdAt: '10:12 05/11/2026', deadline: '09/11/2026' },
];

export const TECHNICIANS = ['Võ Văn Thịnh', 'Lâm Quốc Huy'];

export const FLOOR_OCCUPANCY: FloorOccupancy[] = [
  { floor: 'Tầng 1', occupied: 14, total: 18, rate: 77.8 },
  { floor: 'Tầng 2', occupied: 10, total: 22, rate: 45.5 },
  { floor: 'Tầng 3', occupied: 9, total: 16, rate: 56.3 },
  { floor: 'Tầng 4', occupied: 2, total: 4, rate: 50.0 },
];

export const REVENUE_TREND: RevenuePoint[] = [
  { month: 'T7', roomFee: 98000000, utilities: 37000000 },
  { month: 'T8', roomFee: 103000000, utilities: 39000000 },
  { month: 'T9', roomFee: 108000000, utilities: 40000000 },
  { month: 'T10', roomFee: 110200000, utilities: 35000000 },
];

export const RECENT_ACTIVITIES: ActivityItem[] = [
  { id: 'a1', icon: 'invoice', title: 'Hóa đơn INV-2610-001 đã thanh toán', description: 'Nguyễn Văn Nam (P.302 - G01) thanh toán qua VietQR: 1.789.000 đ', time: '5 phút trước' },
  { id: 'a2', icon: 'ticket', title: 'Phiếu sự cố mới TK-102', description: 'Vỡ vòi sen tắm tại P.204 - G02, mức Khẩn cấp', time: '30 phút trước' },
  { id: 'a3', icon: 'contract', title: 'Hợp đồng HD-2026-P102G04 sắp hết hạn', description: 'Trần Thị Thảo (P.102 - G04) hết hạn 15/01/2027', time: '2 giờ trước' },
  { id: 'a4', icon: 'student', title: 'Sinh viên mới được xếp phòng', description: 'Phạm Ngọc Linh (2022013) vào ở P.301 - G05', time: 'Hôm qua' },
  { id: 'a5', icon: 'room', title: 'Phòng P.303 chuyển sang Trống', description: 'Hoàn tất checkout, giường được giải phóng', time: 'Hôm qua' },
];
