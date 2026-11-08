export type AdminTab =
  | 'dashboard'
  | 'rooms'
  | 'students'
  | 'contracts'
  | 'invoices'
  | 'maintenance';

export type RoomStatus = 'available' | 'occupied' | 'full' | 'maintenance';
export type GenderPolicy = 'Nam' | 'Nữ';
export type RoomType = '4 giường' | '6 giường' | '8 giường';

export interface Room {
  id: string;
  code: string;
  building: string;
  floor: number;
  type: RoomType;
  gender: GenderPolicy;
  pricePerMonth: number;
  totalBeds: number;
  occupiedBeds: number;
  amenities: string[];
  status: RoomStatus;
}

export type StudentStatus = 'active' | 'expiring' | 'checked_out';

export interface Student {
  id: string;
  mssv: string;
  name: string;
  gender: 'Nam' | 'Nữ';
  dateOfBirth: string;
  phone: string;
  email: string;
  cccd: string;
  university: string;
  faculty: string;
  roomBed: string;
  contractEnd: string;
  monthlyRent: number;
  deposit: number;
  status: StudentStatus;
  emergencyContact: {
    name: string;
    phone: string;
    address: string;
  };
}

export type ContractStatus = 'active' | 'expiring' | 'terminated';

export interface Contract {
  id: string;
  studentId: string;
  studentName: string;
  mssv: string;
  roomBed: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  status: ContractStatus;
}

export type InvoiceStatus = 'paid' | 'pending' | 'overdue';

export interface InvoiceItem {
  label: string;
  amount: number;
}

export interface Invoice {
  id: string;
  studentName: string;
  mssv: string;
  roomBed: string;
  month: string;
  items: InvoiceItem[];
  total: number;
  dueDate: string;
  status: InvoiceStatus;
  paidAt?: string;
  overdueDays?: number;
  paymentMemo: string;
}

export type MaintenancePriority = 'Khẩn cấp' | 'Cao' | 'Bình thường';
export type MaintenanceStatus = 'new' | 'assigned' | 'in_progress' | 'completed';

export interface MaintenanceTicket {
  id: string;
  roomBed: string;
  title: string;
  description: string;
  category: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  reporter: string;
  reporterPhone: string;
  createdAt: string;
  assignee?: string;
  deadline?: string;
  note?: string;
}

export interface ActivityItem {
  id: string;
  icon: 'invoice' | 'ticket' | 'contract' | 'student' | 'room';
  title: string;
  description: string;
  time: string;
}

export interface RevenuePoint {
  month: string;
  roomFee: number;
  utilities: number;
}

export interface FloorOccupancy {
  floor: string;
  occupied: number;
  total: number;
  rate: number;
}

export interface AdminProfile {
  name: string;
  email: string;
  avatar: string;
  role: string;
}
