export interface Notice {
  id: string;
  title: string;
  body: string;
  time: string;
  ticketId?: string;
  tone?: "danger" | "warning" | "success" | "brand";
  read: boolean;
}
