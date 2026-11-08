import { useMemo, useState } from 'react';
import { Search, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import type { Contract, ContractStatus } from '../types';
import { formatMoney } from '../../../utils/format';

const STATUS_LABELS: Record<ContractStatus, string> = {
  active: 'Còn hạn',
  expiring: 'Sắp hết hạn',
  terminated: 'Đã hủy',
};

const STATUS_STYLES: Record<ContractStatus, string> = {
  active: 'bg-emerald-50 text-emerald-600',
  expiring: 'bg-amber-50 text-amber-600',
  terminated: 'bg-slate-100 text-slate-500',
};

interface ContractsTabProps {
  contracts: Contract[];
  onExtend: (contract: Contract) => void;
  onTerminate: (contract: Contract) => void;
}

export default function ContractsTab({ contracts, onExtend, onTerminate }: ContractsTabProps) {
  const [status, setStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contracts.filter((c) => {
      if (status !== 'all' && c.status !== status) return false;
      if (q) {
        const haystack = `${c.id} ${c.studentName} ${c.mssv} ${c.roomBed}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [contracts, status, search]);

  const counts = useMemo(() => {
    return {
      active: contracts.filter((c) => c.status === 'active').length,
      expiring: contracts.filter((c) => c.status === 'expiring').length,
      terminated: contracts.filter((c) => c.status === 'terminated').length,
    };
  }, [contracts]);

  const tabs: { id: string; label: string; count: number }[] = [
    { id: 'all', label: 'Tất cả', count: contracts.length },
    { id: 'active', label: 'Đang hiệu lực', count: counts.active },
    { id: 'expiring', label: 'Sắp hết hạn (<15 ngày)', count: counts.expiring },
    { id: 'terminated', label: 'Đã hủy / Thanh lý', count: counts.terminated },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Quản lý vòng đời hợp đồng</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {filtered.length}/{contracts.length} hợp đồng
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã HĐ, tên SV, phòng..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStatus(t.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
              status === t.id
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full min-w-[880px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Mã hợp đồng</th>
              <th className="px-4 py-3">Sinh viên</th>
              <th className="px-4 py-3">Phòng / Giường</th>
              <th className="px-4 py-3">Ngày bắt đầu</th>
              <th className="px-4 py-3">Ngày kết thúc</th>
              <th className="px-4 py-3 text-right">Tiền phòng/tháng</th>
              <th className="px-4 py-3 text-right">Tiền cọc</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono font-bold text-slate-800">{c.id}</td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-800">{c.studentName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{c.mssv}</div>
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-slate-700">{c.roomBed}</td>
                <td className="px-4 py-3 text-slate-500">{c.startDate}</td>
                <td className="px-4 py-3 font-semibold text-slate-700">{c.endDate}</td>
                <td className="px-4 py-3 text-right text-slate-600">{formatMoney(c.monthlyRent)}</td>
                <td className="px-4 py-3 text-right text-slate-600">{formatMoney(c.deposit)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[c.status]}`}>
                    {STATUS_LABELS[c.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {c.status === 'expiring' && (
                    <button
                      type="button"
                      onClick={() => onExtend(c)}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors hover:bg-brand-700"
                    >
                      <RefreshCw className="size-3" />
                      Duyệt gia hạn
                    </button>
                  )}
                  {c.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => onTerminate(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <XCircle className="size-3" />
                      Hủy hợp đồng
                    </button>
                  )}
                  {c.status === 'terminated' && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <CheckCircle2 className="size-3" />
                      Đã thanh lý
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-xs font-medium text-slate-400">
                  Không có hợp đồng phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
