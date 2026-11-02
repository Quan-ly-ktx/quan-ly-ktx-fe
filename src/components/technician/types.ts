export interface ReplacementPart {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export type TicketPriority = 'Khẩn cấp' | 'Cao' | 'Bình thường';
export type TicketStatus = 'new' | 'in_progress' | 'completed';

export interface TechnicianTicket {
  id: string;
  code: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  roomCode: string;
  bedCode?: string;
  deadline: string;
  category: string;
  tenantName: string;
  tenantPhone: string;
  tenantAvatar: string;
  tenantImageUrl?: string;
  resolutionNote?: string;
  resolutionImageUrl?: string;
  parts: ReplacementPart[];
  completedAt?: string;
}

export interface TechnicianProfile {
  name: string;
  phone: string;
  email: string;
  specialty: string;
  avatar: string;
}
