import { LayoutDashboard, BedDouble, Users, FileSignature, Receipt, Wrench, type LucideIcon } from 'lucide-react';
import type { AdminTab } from './types';

export const ADMIN_NAV_ITEMS: { id: AdminTab; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'rooms', label: 'Phòng & Giường', icon: BedDouble },
  { id: 'students', label: 'Sinh viên', icon: Users },
  { id: 'contracts', label: 'Hợp đồng', icon: FileSignature },
  { id: 'invoices', label: 'Hóa đơn', icon: Receipt },
  { id: 'maintenance', label: 'Sự cố', icon: Wrench },
];
