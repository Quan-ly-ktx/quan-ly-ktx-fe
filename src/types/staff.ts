export interface TechnicianStaff {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  specialty: string;
  status: "Đang trực" | "Nghỉ ca";
  activeTickets: number;
}
