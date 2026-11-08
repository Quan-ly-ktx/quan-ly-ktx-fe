import { useState } from 'react';
import Modal from '../../common/Modal';
import type { GenderPolicy, Room, RoomStatus, RoomType } from '../types';
import { BUILDINGS } from '../mockData';

const ROOM_TYPES: { value: RoomType; beds: number }[] = [
  { value: '4 giường', beds: 4 },
  { value: '6 giường', beds: 6 },
  { value: '8 giường', beds: 8 },
];

const AMENITY_OPTIONS = ['Điều hòa', 'Nóng lạnh', 'Tủ sắt', 'Tủ lạnh', 'Bàn học', 'Ban công', 'Quạt'];

const STATUS_OPTIONS: { value: RoomStatus; label: string }[] = [
  { value: 'available', label: 'Trống' },
  { value: 'occupied', label: 'Đang ở' },
  { value: 'full', label: 'Đã đầy' },
  { value: 'maintenance', label: 'Bảo trì' },
];

export type RoomFormData = {
  code: string;
  building: string;
  floor: number;
  type: RoomType;
  gender: GenderPolicy;
  pricePerMonth: number;
  amenities: string[];
  status: RoomStatus;
};

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RoomFormData) => void;
  existingRoom?: Room | null;
  existingCodes: string[];
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';
const labelClass = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400';

export default function RoomModal({ isOpen, onClose, onSubmit, existingRoom, existingCodes }: RoomModalProps) {
  const [code, setCode] = useState(existingRoom?.code ?? '');
  const [building, setBuilding] = useState(existingRoom?.building ?? BUILDINGS[0]);
  const [floor, setFloor] = useState(String(existingRoom?.floor ?? 1));
  const [type, setType] = useState<RoomType>(existingRoom?.type ?? '4 giường');
  const [gender, setGender] = useState<GenderPolicy>(existingRoom?.gender ?? 'Nam');
  const [price, setPrice] = useState(String(existingRoom?.pricePerMonth ?? 1500000));
  const [amenities, setAmenities] = useState<string[]>(existingRoom?.amenities ?? []);
  const [status, setStatus] = useState<RoomStatus>(existingRoom?.status ?? 'available');
  const [error, setError] = useState<string | null>(null);

  const toggleAmenity = (a: string) => {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const handleSubmit = () => {
    const normalized = code.trim().toUpperCase().startsWith('P.') ? code.trim().toUpperCase() : `P.${code.trim()}`;
    if (!/^P\.\d{3}$/.test(normalized)) {
      setError('Số phòng phải có định dạng P.xxx (ví dụ: P.305).');
      return;
    }
    if (!existingRoom && existingCodes.includes(normalized)) {
      setError(`Phòng ${normalized} đã tồn tại. Vui lòng chọn mã khác.`);
      return;
    }
    const priceNum = Number(price.replace(/[^0-9]/g, ''));
    if (!priceNum || priceNum < 500000) {
      setError('Đơn giá thuê phải tối thiểu 500.000 đ/tháng.');
      return;
    }
    onSubmit({
      code: normalized,
      building,
      floor: Number(floor),
      type,
      gender,
      pricePerMonth: priceNum,
      amenities,
      status,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={existingRoom ? `Chỉnh sửa phòng ${existingRoom.code}` : 'Thêm phòng mới'}
      description="Nhập thông tin cơ bản, loại phòng và tiện nghi của phòng KTX"
    >
      <div className="max-h-[65vh] space-y-4 overflow-y-auto p-5">
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="room-code" className={labelClass}>Số phòng</label>
            <input
              id="room-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="P.305"
              disabled={!!existingRoom}
              className={`${inputClass} font-mono font-bold uppercase ${existingRoom ? 'bg-slate-50 text-slate-400' : ''}`}
            />
          </div>
          <div>
            <label htmlFor="room-building" className={labelClass}>Tòa nhà</label>
            <select id="room-building" value={building} onChange={(e) => setBuilding(e.target.value)} className={inputClass}>
              {BUILDINGS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="room-floor" className={labelClass}>Tầng</label>
            <select id="room-floor" value={floor} onChange={(e) => setFloor(e.target.value)} className={inputClass}>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((f) => (
                <option key={f} value={f}>Tầng {f}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="room-type" className={labelClass}>Loại phòng</label>
            <select id="room-type" value={type} onChange={(e) => setType(e.target.value as RoomType)} className={inputClass}>
              {ROOM_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.value}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="room-gender" className={labelClass}>Giới tính</label>
            <select
              id="room-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as GenderPolicy)}
              className={inputClass}
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="room-price" className={labelClass}>Đơn giá/giường/tháng (VNĐ)</label>
            <input
              id="room-price"
              type="number"
              min={500000}
              step={50000}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="room-status" className={labelClass}>Trạng thái</label>
            <select
              id="room-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as RoomStatus)}
              className={inputClass}
              disabled={!!existingRoom && existingRoom.occupiedBeds > 0}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className={labelClass}>Tiện nghi có sẵn</span>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((a) => {
              const active = amenities.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all ${
                    active
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-600'
                  }`}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
        >
          Hủy
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700"
        >
          {existingRoom ? 'Lưu thay đổi' : 'Tạo phòng'}
        </button>
      </div>
    </Modal>
  );
}
