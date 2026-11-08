import { useState } from 'react';
import { User, FileSignature, ShieldAlert, Phone, Mail, IdCard, GraduationCap, BedDouble, CalendarClock, Landmark } from 'lucide-react';
import Modal from '../../common/Modal';
import type { Student } from '../types';
import { formatMoney } from '../../../utils/format';

type ProfileTab = 'info' | 'contract' | 'discipline';

const PROFILE_TABS: { id: ProfileTab; label: string; icon: typeof User }[] = [
  { id: 'info', label: 'Thông tin cá nhân', icon: User },
  { id: 'contract', label: 'Hợp đồng & Cọc', icon: FileSignature },
  { id: 'discipline', label: 'Kỷ luật & Vi phạm', icon: ShieldAlert },
];

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onTransferRoom: (student: Student) => void;
  onCheckout: (student: Student) => void;
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
        <div className="truncate text-xs font-semibold text-slate-800" title={value}>{value}</div>
      </div>
    </div>
  );
}

export default function StudentProfileModal({ isOpen, onClose, student, onTransferRoom, onCheckout }: StudentProfileModalProps) {
  const [tab, setTab] = useState<ProfileTab>('info');

  if (!student) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title={`Hồ sơ: ${student.name}`}
      description={`MSSV ${student.mssv} · ${student.status === 'active' ? 'Đang ở' : student.status === 'expiring' ? 'Sắp hết hạn hợp đồng' : 'Đã rời KTX'}`}
    >
      {/* Tab nav */}
      <div className="flex gap-1 border-b border-slate-100 px-4 pt-2">
        {PROFILE_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-t-lg px-3.5 py-2.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-b-2 border-brand-600 bg-brand-50/50 text-brand-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon className="size-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="max-h-[55vh] overflow-y-auto p-5">
        {tab === 'info' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-3.5">
              <InfoRow icon={IdCard} label="Số CCCD" value={student.cccd} />
              <InfoRow icon={CalendarClock} label="Ngày sinh" value={student.dateOfBirth} />
              <InfoRow icon={User} label="Giới tính" value={student.gender} />
              <InfoRow icon={Phone} label="Số điện thoại" value={student.phone} />
              <InfoRow icon={Mail} label="Email" value={student.email} />
            </div>
            <div className="space-y-3.5">
              <InfoRow icon={GraduationCap} label="Trường" value={student.university} />
              <InfoRow icon={GraduationCap} label="Khoa / Ngành" value={student.faculty} />
              <InfoRow icon={BedDouble} label="Phòng / Giường" value={student.roomBed} />
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Liên hệ khẩn cấp
                </div>
                <div className="mt-1.5 text-xs font-bold text-slate-800">{student.emergencyContact.name}</div>
                <div className="mt-0.5 text-xs font-medium text-slate-600">{student.emergencyContact.phone}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{student.emergencyContact.address}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'contract' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Hợp đồng hiện tại</span>
                <span className="font-mono text-[11px] font-bold text-slate-700">HD-2026-{student.roomBed.replace(/[^A-Z0-9]/g, '')}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Phòng / Giường</div>
                  <div className="font-mono font-bold text-slate-800">{student.roomBed}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Hạn hợp đồng</div>
                  <div className="font-bold text-slate-800">{student.contractEnd}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Tiền phòng/tháng</div>
                  <div className="font-bold text-slate-800">{formatMoney(student.monthlyRent)}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Tiền cọc đang giữ</div>
                  <div className="flex items-center gap-1 font-bold text-slate-800">
                    <Landmark className="size-3 text-slate-400" />
                    {formatMoney(student.deposit)}
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 text-xs text-slate-500">
              Lịch sử thanh toán: 9/10 kỳ gần nhất đúng hạn. Kỳ 10/2026 đang chờ thanh toán.
            </div>
          </div>
        )}

        {tab === 'discipline' && (
          <div className="space-y-3">
            {student.id === 's2' ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
                <div className="font-bold text-amber-700">Biên bản VP-2026-014 · 20/10/2026</div>
                <div className="mt-1 text-amber-600">Mất trật tự quá 23h (lần 1) - Nhắc nhở bằng văn bản, gửi thông báo về tài khoản.</div>
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center text-xs font-medium text-slate-400">
                Sinh viên này chưa có biên bản vi phạm nội quy nào.
              </div>
            )}
          </div>
        )}
      </div>

      {student.status === 'active' && (
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onTransferRoom(student);
            }}
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-100"
          >
            Chuyển phòng
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onCheckout(student);
            }}
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-100"
          >
            Trả phòng / Checkout
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-brand transition-colors hover:bg-brand-700"
          >
            Đóng
          </button>
        </div>
      )}
    </Modal>
  );
}
