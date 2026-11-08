import { useMemo, useState } from 'react';
import { Search, UserCog, CheckCircle2, Wrench } from 'lucide-react';
import type { MaintenanceTicket, MaintenancePriority, MaintenanceStatus } from '../types';
import { TECHNICIANS } from '../mockData';

const PRIORITY_LABELS: Record<MaintenancePriority, string> = {
  'Khẩn cấp': 'Khẩn cấp',
  Cao: 'Cao',
  'Bình thường': 'Bình thường',
};

const PRIORITY_STYLES: Record<MaintenancePriority, string> = {
  'Khẩn cấp': 'bg-red-50 text-red-600 ring-1 ring-red-100',
  Cao: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
  'Bình thường': 'bg-brand-50 text-brand-700 ring-1 ring-brand-100',
};

const STATUS_LABELS: Record<MaintenanceStatus, string> = {
  new: 'Chờ giao',
  assigned: 'Đã giao việc',
  in_progress: 'Đang sửa',
  completed: 'Đã xong',
};

const STATUS_STYLES: Record<MaintenanceStatus, string> = {
  new: 'bg-amber-50 text-amber-600',
  assigned: 'bg-brand-50 text-brand-700',
  in_progress: 'bg-indigo-50 text-indigo-600',
  completed: 'bg-emerald-50 text-emerald-600',
};

interface MaintenanceTabProps {
  tickets: MaintenanceTicket[];
  onDispatch: (ticket: MaintenanceTicket) => void;
  onUpdateStatus: (ticket: MaintenanceTicket, status: MaintenanceStatus) => void;
}

export default function MaintenanceTab({ tickets, onDispatch, onUpdateStatus }: MaintenanceTabProps) {
  const [status, setStatus] = useState<string>('all');
  const [priority, setPriority] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (status !== 'all' && t.status !== status) return false;
      if (priority !== 'all' && t.priority !== priority) return false;
      if (q) {
        const haystack = `${t.id} ${t.roomBed} ${t.title} ${t.reporter} ${t.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, status, priority, search]);

  const newCount = tickets.filter((t) => t.status === 'new').length;
  const urgentCount = tickets.filter((t) => t.priority === 'Khẩn cấp' && t.status !== 'completed').length;

  const selectClass =
    'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Điều phối sự cố & bảo trì</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {filtered.length}/{tickets.length} phiếu ·{' '}
            <span className="font-bold text-amber-600">{newCount} mới</span> ·{' '}
            <span className="font-bold text-red-600">{urgentCount} khẩn cấp</span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã phiếu, phòng, mô tả sự cố..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select aria-label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
          <option value="all">Trạng thái: Tất cả</option>
          {(Object.keys(STATUS_LABELS) as MaintenanceStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <select aria-label="Mức độ" value={priority} onChange={(e) => setPriority(e.target.value)} className={selectClass}>
          <option value="all">Mức độ: Tất cả</option>
          {(Object.keys(PRIORITY_LABELS) as MaintenancePriority[]).map((p) => (
            <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full min-w-[880px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Mã phiếu</th>
              <th className="px-4 py-3">Phòng / Vị trí</th>
              <th className="px-4 py-3">Mô tả hư hỏng</th>
              <th className="px-4 py-3">Mức độ</th>
              <th className="px-4 py-3">Kỹ thuật viên</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono font-bold text-slate-800">{t.id}</td>
                <td className="px-4 py-3 font-mono font-semibold text-slate-700">{t.roomBed}</td>
                <td className="px-4 py-3">
                  <div className="max-w-56 truncate font-semibold text-slate-800" title={t.title}>
                    {t.title}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {t.category} · Báo bởi {t.reporter} · {t.createdAt}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${PRIORITY_STYLES[t.priority]}`}>
                    {PRIORITY_LABELS[t.priority]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {t.assignee ? (
                    <span className="font-semibold text-slate-700">{t.assignee}</span>
                  ) : (
                    <select
                      aria-label={`Chọn kỹ thuật viên cho ${t.id}`}
                      value=""
                      onChange={(e) => {
                        if (e.target.value) onDispatch({ ...t, assignee: e.target.value });
                      }}
                      className="rounded-lg border border-dashed border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-400 outline-none hover:border-brand-400 hover:text-brand-600"
                    >
                      <option value="">Chọn thợ...</option>
                      {TECHNICIANS.map((tech) => (
                        <option key={tech} value={tech}>{tech}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[t.status]}`}>
                    {STATUS_LABELS[t.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    {t.status === 'new' && (
                      <button
                        type="button"
                        onClick={() => onDispatch(t)}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors hover:bg-brand-700"
                      >
                        <UserCog className="size-3" />
                        Giao việc
                      </button>
                    )}
                    {t.status === 'assigned' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(t, 'in_progress')}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[10px] font-bold text-indigo-600 transition-colors hover:bg-indigo-100"
                      >
                        <Wrench className="size-3" />
                        Bắt đầu sửa
                      </button>
                    )}
                    {t.status === 'in_progress' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(t, 'completed')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="size-3" />
                        Nghiệm thu
                      </button>
                    )}
                    {t.status === 'completed' && (
                      <span className="text-[10px] font-semibold text-emerald-600">Đã đóng phiếu</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs font-medium text-slate-400">
                  Không có phiếu sự cố phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
