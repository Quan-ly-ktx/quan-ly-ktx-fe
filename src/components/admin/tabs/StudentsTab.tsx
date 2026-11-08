import { useMemo, useState } from 'react';
import { Search, Eye, ArrowRightLeft, UserX, Download } from 'lucide-react';
import type { Student, StudentStatus } from '../types';

const STATUS_LABELS: Record<StudentStatus, string> = {
  active: 'Đang ở',
  expiring: 'Sắp hết HĐ',
  checked_out: 'Đã rời KTX',
};

const STATUS_STYLES: Record<StudentStatus, string> = {
  active: 'bg-emerald-50 text-emerald-600',
  expiring: 'bg-amber-50 text-amber-600',
  checked_out: 'bg-slate-100 text-slate-500',
};

const FACULTIES = ['Tất cả', 'Khoa học máy tính', 'Kinh tế đối ngoại', 'Điện tử viễn thông', 'Kiến trúc', 'Quản trị kinh doanh', 'Cơ khí', 'Tài chính - Ngân hàng', 'Điện - Điện tử'];

interface StudentsTabProps {
  students: Student[];
  onViewProfile: (student: Student) => void;
  onTransferRoom: (student: Student) => void;
  onCheckout: (student: Student) => void;
  onExport: () => void;
}

export default function StudentsTab({ students, onViewProfile, onTransferRoom, onCheckout, onExport }: StudentsTabProps) {
  const [search, setSearch] = useState('');
  const [faculty, setFaculty] = useState('Tất cả');
  const [roomFilter, setRoomFilter] = useState('all');
  const [status, setStatus] = useState<string>('all');

  const roomOptions = useMemo(
    () => [...new Set(students.filter((s) => s.roomBed !== '—').map((s) => s.roomBed.split(' - ')[0]))].sort(),
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (faculty !== 'Tất cả' && s.faculty !== faculty) return false;
      if (roomFilter !== 'all' && !s.roomBed.startsWith(roomFilter)) return false;
      if (status !== 'all' && s.status !== status) return false;
      if (q) {
        const haystack = `${s.mssv} ${s.name} ${s.phone} ${s.email} ${s.cccd} ${s.roomBed}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [students, search, faculty, roomFilter, status]);

  const selectClass =
    'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Quản lý hồ sơ sinh viên nội trú</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {filtered.length}/{students.length} sinh viên · {students.filter((s) => s.status === 'active').length} đang ở
          </p>
        </div>
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
        >
          <Download className="size-3.5" />
          Xuất Excel
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm MSSV, họ tên, SĐT, CCCD, phòng..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select aria-label="Khoa" value={faculty} onChange={(e) => setFaculty(e.target.value)} className={selectClass}>
          {FACULTIES.map((f) => (
            <option key={f} value={f}>{f === 'Tất cả' ? 'Khoa: Tất cả' : f}</option>
          ))}
        </select>
        <select aria-label="Phòng" value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)} className={selectClass}>
          <option value="all">Phòng: Tất cả</option>
          {roomOptions.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <select aria-label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
          <option value="all">Trạng thái: Tất cả</option>
          {(Object.keys(STATUS_LABELS) as StudentStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">MSSV</th>
              <th className="px-4 py-3">Họ và tên</th>
              <th className="px-4 py-3">Giới tính</th>
              <th className="px-4 py-3">SĐT</th>
              <th className="px-4 py-3">Phòng / Giường</th>
              <th className="px-4 py-3">Hạn hợp đồng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono font-medium text-slate-600">{s.mssv}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700">
                      {s.name.split(' ').slice(-1)[0].slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-800">{s.name}</div>
                      <div className="truncate text-[10px] text-slate-400">{s.faculty}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500">{s.gender}</td>
                <td className="px-4 py-3 font-medium text-slate-600">{s.phone}</td>
                <td className="px-4 py-3 font-mono font-semibold text-slate-700">{s.roomBed}</td>
                <td className="px-4 py-3 text-slate-500">{s.contractEnd}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[s.status]}`}>
                    {STATUS_LABELS[s.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onViewProfile(s)}
                      aria-label={`Xem hồ sơ ${s.name}`}
                      title="Xem hồ sơ"
                      className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                    >
                      <Eye className="size-3.5" />
                    </button>
                    {s.status === 'active' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onTransferRoom(s)}
                          aria-label={`Chuyển phòng ${s.name}`}
                          title="Chuyển phòng"
                          className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                        >
                          <ArrowRightLeft className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onCheckout(s)}
                          aria-label={`Trả phòng ${s.name}`}
                          title="Trả phòng / Checkout"
                          className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <UserX className="size-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-xs font-medium text-slate-400">
                  Không tìm thấy sinh viên phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
