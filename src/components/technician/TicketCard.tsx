import { BedDouble, Clock, Play, Camera } from 'lucide-react';
import type { TechnicianTicket } from './types';

interface TicketCardProps {
  ticket: TechnicianTicket;
  onAccept: (ticketId: string) => void;
  onComplete: (ticket: TechnicianTicket) => void;
  onSelect: (ticket: TechnicianTicket) => void;
}

export default function TicketCard({
  ticket,
  onAccept,
  onComplete,
  onSelect,
}: TicketCardProps) {
  const getBorderColor = () => {
    switch (ticket.priority) {
      case 'Khẩn cấp':
        return 'border-l-4 border-l-red-500';
      case 'Cao':
        return 'border-l-4 border-l-amber-500';
      default:
        return 'border-l-4 border-l-blue-500';
    }
  };

  const renderPriorityBadge = () => {
    switch (ticket.priority) {
      case 'Khẩn cấp':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-2xs">
            <span className="size-1.5 rounded-full bg-white animate-pulse" />
            Khẩn cấp
          </span>
        );
      case 'Cao':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            <span className="size-1.5 rounded-full bg-amber-500" />
            Cao
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
            <span className="size-1.5 rounded-full bg-brand-500" />
            Bình thường
          </span>
        );
    }
  };

  const renderStatusBadge = () => {
    switch (ticket.status) {
      case 'new':
        return (
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
            Mới giao
          </span>
        );
      case 'in_progress':
        return (
          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
            Đang xử lý
          </span>
        );
      case 'completed':
        return (
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
            Hoàn thành
          </span>
        );
    }
  };

  return (
    <div
      onClick={() => onSelect(ticket)}
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:shadow-md cursor-pointer ${getBorderColor()}`}
    >
      {/* Top Badges */}
      <div className="flex items-center justify-between">
        <div>{renderPriorityBadge()}</div>
        <div>{renderStatusBadge()}</div>
      </div>

      {/* Title */}
      <h3 className="mt-3 font-heading text-base font-bold text-slate-900 leading-snug">
        {ticket.title}
      </h3>

      {/* Room & Bed */}
      <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
        <BedDouble className="size-4 text-slate-400 shrink-0" />
        <span>
          {ticket.roomCode}
          {ticket.bedCode ? ` · Giường ${ticket.bedCode}` : ''}
        </span>
      </div>

      {/* Due Time & Code */}
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 font-medium">
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 text-slate-400" />
          <span>{ticket.deadline}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">{ticket.code}</span>
      </div>

      {/* Action Button */}
      {ticket.status === 'new' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAccept(ticket.id);
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors"
        >
          <Play className="size-3.5 fill-current" />
          <span>Nhận việc</span>
        </button>
      )}

      {ticket.status === 'in_progress' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onComplete(ticket);
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <Camera className="size-3.5" />
          <span>Hoàn thành</span>
        </button>
      )}
    </div>
  );
}
