import { useState } from 'react';
import Modal from '../../common/Modal';
import type { Room, Student } from '../types';
import { formatMoney } from '../../../utils/format';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  availableRooms: Room[];
  onConfirmCheckout: () => void;
  onConfirmTransfer: (roomCode: string) => void;
  mode: 'checkout' | 'transfer';
}

export default function CheckoutModal({
  isOpen,
  onClose,
  student,
  availableRooms,
  onConfirmCheckout,
  onConfirmTransfer,
  mode,
}: CheckoutModalProps) {
  const [targetRoom, setTargetRoom] = useState('');

  if (!student) return null;

  const isCheckout = mode === 'checkout';
  const compatibleRooms = availableRooms.filter(
    (r) => r.status !== 'maintenance' && r.occupiedBeds < r.totalBeds && r.gender === student.gender
  );

  const refund = student.deposit - 115000 - 100000;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={isCheckout ? `Thanh lý trả phòng: ${student.name}` : `Chuyển phòng: ${student.name}`}
      description={
        isCheckout
          ? 'Kiểm kê tài sản và quyết toán hoàn cọc theo quy định'
          : `Chỉ cho phép chuyển sang giường trống trong phòng cùng giới tính (${student.gender})`
      }
    >
      <div className="max-h-[60vh] space-y-4 overflow-y-auto p-5">
        <div className="rounded-xl bg-slate-50 p-3 text-xs">
          <div className="font-bold text-slate-800">
            {student.name} · {student.mssv} · Hiện ở {student.roomBed}
          </div>
          <div className="mt-0.5 text-slate-500">Hạn hợp đồng: {student.contractEnd}</div>
        </div>

        {isCheckout ? (
          <>
            <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Biên bản kiểm kê tài sản bàn giao
              </div>
              <label className="flex items-center gap-2 font-medium text-slate-700">
                <input type="checkbox" defaultChecked className="size-3.5 accent-brand-600" />
                Chìa khóa phòng & thẻ từ: Đầy đủ (0 đ)
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-700">
                <input type="checkbox" defaultChecked className="size-3.5 accent-brand-600" />
                Đệm & dát giường: Nguyên vẹn (0 đ)
              </label>
              <label className="flex items-center gap-2 font-medium text-amber-700">
                <input type="checkbox" defaultChecked className="size-3.5 accent-amber-500" />
                Khóa tủ cá nhân bị gãy chốt - Đền bù: 100.000 đ
              </label>
            </div>
            <div className="space-y-1.5 rounded-xl border border-slate-200 p-4 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Quyết toán tài chính hoàn cọc
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tiền cọc ban đầu đang giữ</span>
                <span className="font-semibold text-emerald-600">+ {formatMoney(student.deposit)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tiền điện/nước kỳ cuối</span>
                <span className="font-semibold text-red-600">- 115.000 đ</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Khấu trừ đền bù hỏng hóc</span>
                <span className="font-semibold text-red-600">- 100.000 đ</span>
              </div>
              <div className="border-t border-dashed border-slate-200 pt-1.5">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-900">Hoàn lại sinh viên</span>
                  <span className="font-heading text-sm font-extrabold text-brand-600">{formatMoney(refund)}</span>
                </div>
              </div>
              <div className="pt-1 text-[11px] text-slate-400">
                Số TK nhận hoàn cọc: 1903456789 - Techcombank (Chủ TK: {student.name.toUpperCase()})
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <label htmlFor="transfer-target" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Chọn phòng đích còn giường trống (cùng giới tính)
            </label>
            {compatibleRooms.length > 0 ? (
              <select
                id="transfer-target"
                value={targetRoom}
                onChange={(e) => setTargetRoom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              >
                <option value="">-- Chọn phòng --</option>
                {compatibleRooms.map((r) => (
                  <option key={r.id} value={r.code}>
                    {r.code} ({r.building} - T{r.floor}) · còn {r.totalBeds - r.occupiedBeds}/{r.totalBeds} giường · {formatMoney(r.pricePerMonth)}/tháng
                  </option>
                ))}
              </select>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-slate-200 p-4 text-center text-xs font-medium text-slate-400">
                Hiện không có phòng cùng giới tính nào còn giường trống.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
        >
          Hủy
        </button>
        {isCheckout ? (
          <button
            type="button"
            onClick={onConfirmCheckout}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700"
          >
            Xác nhận hoàn cọc & giải phóng giường
          </button>
        ) : (
          <button
            type="button"
            onClick={() => targetRoom && onConfirmTransfer(targetRoom)}
            disabled={!targetRoom}
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Xác nhận chuyển phòng
          </button>
        )}
      </div>
    </Modal>
  );
}
