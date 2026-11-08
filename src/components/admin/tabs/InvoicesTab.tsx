import { useMemo, useState } from 'react';
import { Search, Plus, Eye, Download, QrCode, BellRing } from 'lucide-react';
import type { Invoice, InvoiceStatus } from '../types';
import { formatMoney } from '../../../utils/format';

const STATUS_LABELS: Record<InvoiceStatus, string> = {
  paid: 'Đã thanh toán',
  pending: 'Chờ nộp',
  overdue: 'Quá hạn',
};

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  paid: 'bg-emerald-50 text-emerald-600',
  pending: 'bg-amber-50 text-amber-600',
  overdue: 'bg-red-50 text-red-600',
};

interface InvoicesTabProps {
  invoices: Invoice[];
  onCreateInvoice: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  onMarkPaid: (invoice: Invoice) => void;
  onRemindAll: () => void;
  onExport: () => void;
}

export default function InvoicesTab({ invoices, onCreateInvoice, onViewInvoice, onMarkPaid, onRemindAll, onExport }: InvoicesTabProps) {
  const [month, setMonth] = useState('10/2026');
  const [status, setStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const months = useMemo(() => [...new Set(invoices.map((i) => i.month))].sort().reverse(), [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((i) => {
      if (month !== 'all' && i.month !== month) return false;
      if (status !== 'all' && i.status !== status) return false;
      if (q) {
        const haystack = `${i.id} ${i.studentName} ${i.mssv} ${i.roomBed}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [invoices, month, status, search]);

  const counts = useMemo(
    () => ({
      paid: invoices.filter((i) => i.status === 'paid').length,
      pending: invoices.filter((i) => i.status === 'pending').length,
      overdue: invoices.filter((i) => i.status === 'overdue').length,
    }),
    [invoices]
  );

  const selectClass =
    'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Quản lý hóa đơn thu tiền & đối soát VietQR</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {filtered.length}/{invoices.length} hóa đơn · Tổng phát hành{' '}
            <span className="font-bold text-slate-800">{formatMoney(filtered.reduce((s, i) => s + i.total, 0))}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRemindAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-100"
          >
            <BellRing className="size-3.5" />
            Gửi nhắc nợ tất cả
          </button>
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <Download className="size-3.5" />
            Xuất Excel
          </button>
          <button
            type="button"
            onClick={onCreateInvoice}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700"
          >
            <Plus className="size-3.5" />
            Tạo hóa đơn
          </button>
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
            placeholder="Tìm mã HĐ, tên sinh viên, phòng..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select aria-label="Kỳ hóa đơn" value={month} onChange={(e) => setMonth(e.target.value)} className={selectClass}>
          <option value="all">Kỳ: Tất cả</option>
          {months.map((m) => (
            <option key={m} value={m}>Tháng {m}</option>
          ))}
        </select>
        <select aria-label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
          <option value="all">Trạng thái: Tất cả</option>
          <option value="paid">Đã nộp ({counts.paid})</option>
          <option value="pending">Chờ nộp ({counts.pending})</option>
          <option value="overdue">Quá hạn ({counts.overdue})</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Mã hóa đơn</th>
              <th className="px-4 py-3">Sinh viên</th>
              <th className="px-4 py-3">Phòng / Giường</th>
              <th className="px-4 py-3">Kỳ</th>
              <th className="px-4 py-3 text-right">Tổng tiền</th>
              <th className="px-4 py-3">Hạn nộp</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono font-bold text-slate-800">{inv.id}</td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-800">{inv.studentName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{inv.mssv}</div>
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-slate-700">{inv.roomBed}</td>
                <td className="px-4 py-3 text-slate-500">{inv.month}</td>
                <td className="px-4 py-3 text-right font-bold text-slate-900">{formatMoney(inv.total)}</td>
                <td className="px-4 py-3 text-slate-500">{inv.dueDate}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[inv.status]}`}>
                    {STATUS_LABELS[inv.status]}
                    {inv.status === 'overdue' && inv.overdueDays ? ` ${inv.overdueDays} ngày` : ''}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onViewInvoice(inv)}
                      aria-label={`Xem hóa đơn ${inv.id}`}
                      title="Xem chi tiết & mã VietQR"
                      className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                    >
                      <QrCode className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewInvoice(inv)}
                      aria-label={`Xem chi tiết ${inv.id}`}
                      title="Xem chi tiết"
                      className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                    >
                      <Eye className="size-3.5" />
                    </button>
                    {inv.status !== 'paid' && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(inv)}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors hover:bg-emerald-700"
                      >
                        Gạch nợ
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-xs font-medium text-slate-400">
                  Không có hóa đơn phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
