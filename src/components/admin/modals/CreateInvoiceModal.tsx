import { useState } from 'react';
import Modal from '../../common/Modal';
import type { Invoice, Student } from '../types';
import { formatMoney } from '../../../utils/format';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onSubmit: (invoice: Invoice) => void;
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500';
const labelClass = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400';

export default function CreateInvoiceModal({ isOpen, onClose, students, onSubmit }: CreateInvoiceModalProps) {
  const [studentId, setStudentId] = useState('');
  const [roomFee, setRoomFee] = useState('1500000');
  const [electric, setElectric] = useState('161000');
  const [water, setWater] = useState('48000');
  const [service, setService] = useState('80000');
  const [month, setMonth] = useState('11/2026');
  const [dueDate, setDueDate] = useState('05/12/2026');
  const [error, setError] = useState<string | null>(null);

  const activeStudents = students.filter((s) => s.status === 'active');
  const selected = students.find((s) => s.id === studentId);

  const num = (v: string) => Number(v.replace(/[^0-9]/g, '')) || 0;
  const total = num(roomFee) + num(electric) + num(water) + num(service);

  const handleSubmit = () => {
    if (!selected) {
      setError('Vui lòng chọn sinh viên cần tạo hóa đơn.');
      return;
    }
    if (num(roomFee) <= 0) {
      setError('Tiền phòng phải lớn hơn 0.');
      return;
    }
    const bed = selected.roomBed.split(' - ')[1] ?? 'G01';
    const roomPart = selected.roomBed.split(' - ')[0].replace('P.', 'P');
    onSubmit({
      id: '',
      studentName: selected.name,
      mssv: selected.mssv,
      roomBed: selected.roomBed,
      month,
      items: [
        { label: `Tiền phòng tháng ${month}`, amount: num(roomFee) },
        { label: 'Tiền điện (phân bổ theo ngày ở)', amount: num(electric) },
        { label: 'Tiền nước (phân bổ theo ngày ở)', amount: num(water) },
        { label: 'Dịch vụ (Wifi, rác, vệ sinh)', amount: num(service) },
      ],
      total,
      dueDate,
      status: 'pending',
      paymentMemo: `KTX ${roomPart} ${bed} THANG${month.split('/')[0]}`,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title="Tạo hóa đơn mới"
      description="Phát hành hóa đơn tiền phòng & điện nước cho sinh viên, kèm mã VietQR động"
    >
      <div className="max-h-[60vh] space-y-4 overflow-y-auto p-5">
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="inv-student" className={labelClass}>Sinh viên</label>
          <select
            id="inv-student"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className={inputClass}
          >
            <option value="">-- Chọn sinh viên đang ở --</option>
            {activeStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.mssv}) - {s.roomBed}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="inv-month" className={labelClass}>Kỳ hóa đơn</label>
            <input id="inv-month" type="text" value={month} onChange={(e) => setMonth(e.target.value)} placeholder="11/2026" className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-due" className={labelClass}>Hạn nộp</label>
            <input id="inv-due" type="text" value={dueDate} onChange={(e) => setDueDate(e.target.value)} placeholder="05/12/2026" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="inv-room" className={labelClass}>Tiền phòng (VNĐ)</label>
            <input id="inv-room" type="number" min={0} value={roomFee} onChange={(e) => setRoomFee(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-elec" className={labelClass}>Tiền điện (VNĐ)</label>
            <input id="inv-elec" type="number" min={0} value={electric} onChange={(e) => setElectric(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-water" className={labelClass}>Tiền nước (VNĐ)</label>
            <input id="inv-water" type="number" min={0} value={water} onChange={(e) => setWater(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-service" className={labelClass}>Dịch vụ (VNĐ)</label>
            <input id="inv-service" type="number" min={0} value={service} onChange={(e) => setService(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3">
          <span className="text-xs font-bold text-brand-800">Tổng cộng cần thu</span>
          <span className="font-heading text-lg font-extrabold text-brand-600">{formatMoney(total)}</span>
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
          Phát hành hóa đơn
        </button>
      </div>
    </Modal>
  );
}
