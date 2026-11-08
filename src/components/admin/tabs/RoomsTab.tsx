import { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Download, Users, Wind, ShowerHead, BedDouble } from 'lucide-react';
import type { Room, RoomStatus, RoomType } from '../types';
import { BUILDINGS } from '../mockData';
import { formatMoney } from '../../../utils/format';

const STATUS_LABELS: Record<RoomStatus, string> = {
  available: 'Trống',
  occupied: 'Đang ở',
  full: 'Đã đầy',
  maintenance: 'Bảo trì',
};

const STATUS_STYLES: Record<RoomStatus, string> = {
  available: 'bg-emerald-50 text-emerald-600',
  occupied: 'bg-brand-50 text-brand-700',
  full: 'bg-slate-100 text-slate-500',
  maintenance: 'bg-amber-50 text-amber-600',
};

const AMENITY_ICONS: Record<string, typeof Wind> = {
  'Điều hòa': Wind,
  'Nóng lạnh': ShowerHead,
};

interface RoomsTabProps {
  rooms: Room[];
  onAddRoom: () => void;
  onEditRoom: (room: Room) => void;
  onDeleteRoom: (room: Room) => void;
  onExport: () => void;
}

export default function RoomsTab({ rooms, onAddRoom, onEditRoom, onDeleteRoom, onExport }: RoomsTabProps) {
  const [building, setBuilding] = useState<string>('all');
  const [floor, setFloor] = useState<string>('all');
  const [type, setType] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const floors = useMemo(
    () => [...new Set(rooms.map((r) => r.floor))].sort((a, b) => a - b),
    [rooms]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      if (building !== 'all' && r.building !== building) return false;
      if (floor !== 'all' && r.floor !== Number(floor)) return false;
      if (type !== 'all' && r.type !== type) return false;
      if (status !== 'all' && r.status !== status) return false;
      if (q && !r.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rooms, building, floor, type, status, search]);

  const hasFilter = building !== 'all' || floor !== 'all' || type !== 'all' || status !== 'all' || search.trim() !== '';
  const clearFilters = () => {
    setBuilding('all');
    setFloor('all');
    setType('all');
    setStatus('all');
    setSearch('');
  };

  const selectClass =
    'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';

  return (
    <div className="space-y-4">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Quản lý danh mục phòng</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {filtered.length}/{rooms.length} phòng · {rooms.reduce((s, r) => s + r.totalBeds, 0)} giường tổng
          </p>
        </div>
        <div className="flex items-center gap-2">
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
            onClick={onAddRoom}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700"
          >
            <Plus className="size-3.5" />
            Thêm phòng mới
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs">
        <div className="relative min-w-44 flex-1">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm số phòng (P.301)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select aria-label="Tòa nhà" value={building} onChange={(e) => setBuilding(e.target.value)} className={selectClass}>
          <option value="all">Tòa nhà: Tất cả</option>
          {BUILDINGS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <select aria-label="Tầng" value={floor} onChange={(e) => setFloor(e.target.value)} className={selectClass}>
          <option value="all">Tầng: Tất cả</option>
          {floors.map((f) => (
            <option key={f} value={f}>Tầng {f}</option>
          ))}
        </select>
        <select aria-label="Loại phòng" value={type} onChange={(e) => setType(e.target.value)} className={selectClass}>
          <option value="all">Loại: Tất cả</option>
          {(['4 giường', '6 giường', '8 giường'] as RoomType[]).map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select aria-label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
          <option value="all">Trạng thái: Tất cả</option>
          {(Object.keys(STATUS_LABELS) as RoomStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        {hasFilter && (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl px-3 py-2 text-xs font-bold text-brand-600 hover:bg-brand-50 transition-colors"
          >
            Xóa lọc
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Số phòng</th>
              <th className="px-4 py-3">Tòa / Tầng</th>
              <th className="px-4 py-3">Loại phòng</th>
              <th className="px-4 py-3">Giới tính</th>
              <th className="px-4 py-3 text-right">Đơn giá/tháng</th>
              <th className="px-4 py-3">Giường</th>
              <th className="px-4 py-3">Tiện nghi</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((room) => {
              const canDelete = room.occupiedBeds === 0;
              return (
                <tr key={room.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-bold text-slate-900">{room.code}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {room.building} · T{room.floor}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{room.type}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        room.gender === 'Nam' ? 'bg-blue-50 text-brand-700' : 'bg-pink-50 text-pink-600'
                      }`}
                    >
                      {room.gender}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-800">
                    {formatMoney(room.pricePerMonth)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <BedDouble className="size-3.5 text-slate-400" />
                      <span className="font-semibold text-slate-700">
                        {room.occupiedBeds}/{room.totalBeds}
                      </span>
                      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${room.occupiedBeds === room.totalBeds ? 'bg-slate-400' : 'bg-brand-500'}`}
                          style={{ width: `${(room.occupiedBeds / room.totalBeds) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex max-w-44 flex-wrap gap-1">
                      {room.amenities.slice(0, 3).map((a) => {
                        const Icon = AMENITY_ICONS[a];
                        return (
                          <span
                            key={a}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
                          >
                            {Icon && <Icon className="size-3" />}
                            {a}
                          </span>
                        );
                      })}
                      {room.amenities.length > 3 && (
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                          +{room.amenities.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[room.status]}`}>
                      {STATUS_LABELS[room.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditRoom(room)}
                        aria-label={`Sửa phòng ${room.code}`}
                        title="Sửa phòng"
                        className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRoom(room)}
                        disabled={!canDelete}
                        aria-label={`Xóa phòng ${room.code}`}
                        title={canDelete ? 'Xóa phòng' : 'Không thể xóa: Phòng đang có người ở hoặc hợp đồng hiệu lực'}
                        className={`grid size-7 place-items-center rounded-lg transition-colors ${
                          canDelete
                            ? 'text-slate-400 hover:bg-red-50 hover:text-red-600'
                            : 'cursor-not-allowed text-slate-200'
                        }`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center">
                  <Users className="mx-auto size-8 text-slate-200" />
                  <p className="mt-2 text-xs font-medium text-slate-400">Không có phòng phù hợp bộ lọc.</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-2 text-xs font-bold text-brand-600 hover:underline"
                  >
                    Bỏ lọc để xem tất cả
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
