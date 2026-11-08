import { useState } from 'react';
import { UserCog, Clock, StickyNote } from 'lucide-react';
import Modal from '../../common/Modal';
import type { MaintenanceTicket } from '../types';
import { TECHNICIANS } from '../mockData';

interface DispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: MaintenanceTicket | null;
  onSubmit: (data: { technician: string; note: string; deadline: string }) => void;
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';
const labelClass = 'mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400';

export default function DispatchModal({ isOpen, onClose, ticket, onSubmit }: DispatchModalProps) {
  const [technician, setTechnician] = useState(ticket?.assignee ?? '');
  const [note, setNote] = useState(ticket?.note ?? '');
  const [deadline, setDeadline] = useState(ticket?.deadline ?? '');

  if (!ticket) return null;

  const handleSubmit = () => {
    if (!technician) return;
    onSubmit({ technician, note, deadline });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={`Điều phối sự cố ${ticket.id}`}
      description={`${ticket.title} - ${ticket.roomBed}`}
    >
      <div className="space-y-4 p-5">
        <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
          <div className="font-bold text-slate-800">
            Người báo: {ticket.reporter} · SĐT: {ticket.reporterPhone}
          </div>
          <div className="mt-1 text-slate-500">Gửi lúc: {ticket.createdAt}</div>
          <p className="mt-1.5 rounded-lg bg-white p-2.5 text-slate-600 ring-1 ring-slate-200">
            “{ticket.description}”
          </p>
        </div>

        <div>
          <label htmlFor="dispatch-tech" className={labelClass}>
            <UserCog className="size-3.5" /> Chọn kỹ thuật viên
          </label>
          <select
            id="dispatch-tech"
            value={technician}
            onChange={(e) => setTechnician(e.target.value)}
            className={inputClass}
          >
            <option value="">-- Chọn kỹ thuật viên --</option>
            {TECHNICIANS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="dispatch-note" className={labelClass}>
            <StickyNote className="size-3.5" /> Ghi chú dặn dò
          </label>
          <textarea
            id="dispatch-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Mang theo vòi sen mới phi 21 và băng tan qua thay gấp."
            className={`${inputClass} resize-none`}
          />
        </div>

        <div>
          <label htmlFor="dispatch-deadline" className={labelClass}>
            <Clock className="size-3.5" /> Hạn hoàn thành
          </label>
          <input
            id="dispatch-deadline"
            type="text"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            placeholder="06/11/2026 - 11:30 (trong vòng 3 tiếng)"
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
        >
          Đóng
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!technician}
          className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Giao việc & thông báo cho thợ
        </button>
      </div>
    </Modal>
  );
}
