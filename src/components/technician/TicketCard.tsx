import { PriorityTag } from "../common/UIElements";
import type { Ticket } from "../../types";

export function TicketCard({
  ticket,
  onClick,
  isSelected = false,
}: {
  ticket: Ticket;
  onClick: () => void;
  isSelected?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-sm border p-3.5 shadow-xs transition-all ${
        isSelected
          ? "border-brand-500 bg-brand-50/40 ring-1 ring-brand-500/30 shadow-xs"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-2xs font-semibold text-slate-400">
          {ticket.id} · P.{ticket.room} {ticket.bed ? `(${ticket.bed})` : ""}
        </span>
        <PriorityTag priority={ticket.priority} />
      </div>
      <h3 className="mt-1 text-xs font-bold text-slate-900 line-clamp-1">{ticket.title}</h3>
      <p className="mt-1 text-2xs text-slate-500 line-clamp-2">{ticket.description}</p>
      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-2xs text-slate-400">
        <span>Báo: {ticket.reporter}</span>
        <span
          className={`font-semibold ${
            ticket.status === "Mới giao"
              ? "text-brand-600"
              : ticket.status === "Đang xử lý"
              ? "text-amber-600"
              : "text-emerald-600"
          }`}
        >
          {ticket.status}
        </span>
      </div>
    </div>
  );
}
