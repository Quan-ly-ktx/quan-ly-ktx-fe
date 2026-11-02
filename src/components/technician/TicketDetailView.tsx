import { useState, useRef } from 'react';
import {
  ChevronLeft,
  Check,
  Camera,
  Plus,
  Trash2,
  Clock,
  Phone,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import type { TechnicianTicket, ReplacementPart } from './types';

interface TicketDetailViewProps {
  ticket: TechnicianTicket;
  onBack: () => void;
  onSubmitResolution: (ticketId: string, data: {
    note: string;
    parts: ReplacementPart[];
    photoUrl?: string;
  }) => void;
}

export default function TicketDetailView({
  ticket,
  onBack,
  onSubmitResolution,
}: TicketDetailViewProps) {
  const [resolutionNote, setResolutionNote] = useState(ticket.resolutionNote || '');
  const [parts, setParts] = useState<ReplacementPart[]>(ticket.parts || []);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(ticket.resolutionImageUrl || null);
  const [viewTenantImage, setViewTenantImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addPart = () => {
    setParts((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: '',
        unitPrice: 0,
        quantity: 1,
      },
    ]);
  };

  const removePart = (id: string) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePart = (id: string, field: keyof ReplacementPart, value: string | number) => {
    setParts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const totalCost = parts.reduce((sum, p) => sum + (p.unitPrice || 0) * (p.quantity || 1), 0);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAfterPhoto(URL.createObjectURL(file));
    }
  };

  const isFormValid = resolutionNote.trim().length >= 10;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    onSubmitResolution(ticket.id, {
      note: resolutionNote,
      parts,
      photoUrl: afterPhoto || undefined,
    });
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8 max-w-2xl mx-auto">
      {/* Top Bar with Back Arrow */}
      <div className="flex items-center gap-3 py-2 border-b border-slate-100">
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại"
          className="grid size-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft className="size-6" />
        </button>
        <div>
          <span className="font-mono text-xs font-bold text-slate-400 leading-none">
            {ticket.code}
          </span>
          <h1 className="font-heading text-base font-bold text-slate-900 leading-tight">
            Chi tiết công việc
          </h1>
        </div>
      </div>

      {/* Ticket Summary Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
        {/* Badges */}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-0.5 text-xs font-bold text-white shadow-2xs">
            <span className="size-1.5 rounded-full bg-white animate-pulse" />
            {ticket.priority}
          </span>
          <span className="rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
            {ticket.status === 'in_progress' ? 'Đang xử lý' : ticket.status === 'completed' ? 'Hoàn thành' : 'Mới giao'}
          </span>
        </div>

        {/* Room & Bed Pill + Code */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center rounded-lg bg-slate-900 px-3 py-1 font-mono text-xs font-bold text-white">
            {ticket.roomCode} · Giường {ticket.bedCode || 'Chung'}
          </div>
          <span className="font-mono text-xs text-slate-400 font-semibold">{ticket.code}</span>
        </div>

        {/* Title & Description */}
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900 leading-snug">
            {ticket.title}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 font-normal">
            {ticket.description}
          </p>
        </div>

        {/* Tenant Card */}
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
              {ticket.tenantAvatar}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">{ticket.tenantName}</div>
              <div className="font-mono text-[11px] text-slate-500 font-medium">{ticket.tenantPhone}</div>
            </div>
          </div>
          <a
            href={`tel:${ticket.tenantPhone}`}
            className="grid size-8 place-items-center rounded-lg bg-white border border-slate-200 text-brand-600 hover:bg-brand-50 transition-colors shadow-2xs"
            title="Gọi người thuê"
          >
            <Phone className="size-4" />
          </a>
        </div>

        {/* Deadline Box */}
        <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3">
          <div className="grid size-8 place-items-center rounded-full bg-amber-100 text-amber-700">
            <Clock className="size-4" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-amber-800">Hạn xử lý</div>
            <div className="text-xs font-bold text-slate-900">{ticket.deadline}</div>
          </div>
        </div>

        {/* Tenant Photo Attachment */}
        <div
          onClick={() => setViewTenantImage(!viewTenantImage)}
          className="flex items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50/40 p-4 text-xs font-semibold text-brand-700 cursor-pointer hover:bg-blue-50 transition-colors"
        >
          <ImageIcon className="size-4" />
          <span>Ảnh người thuê đính kèm</span>
        </div>

        {viewTenantImage && (
          <div className="rounded-xl overflow-hidden border border-slate-200 mt-2">
            <img
              src={ticket.tenantImageUrl || 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80'}
              alt="Hiện trạng người thuê chụp"
              className="w-full h-48 object-cover"
            />
          </div>
        )}
      </div>

      {/* Process Stepper */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        {/* Step 1 */}
        <div className="flex flex-col items-center gap-1.5 flex-1">
          <div className="grid size-8 place-items-center rounded-full bg-emerald-500 text-white shadow-2xs">
            <Check className="size-4 stroke-[3]" />
          </div>
          <span className="text-[11px] font-bold text-slate-800">Tiếp nhận</span>
        </div>

        <div className="h-0.5 w-12 bg-emerald-500 rounded-full -mt-4" />

        {/* Step 2 */}
        <div className="flex flex-col items-center gap-1.5 flex-1">
          <div className="grid size-8 place-items-center rounded-full bg-brand-600 text-white font-bold text-xs shadow-2xs">
            2
          </div>
          <span className="text-[11px] font-bold text-brand-700">Kiểm tra</span>
        </div>

        <div className="h-0.5 w-12 bg-slate-200 rounded-full -mt-4" />

        {/* Step 3 */}
        <div className="flex flex-col items-center gap-1.5 flex-1">
          <div className="grid size-8 place-items-center rounded-full bg-slate-100 text-slate-400 font-bold text-xs">
            3
          </div>
          <span className="text-[11px] font-medium text-slate-400">Hoàn thành</span>
        </div>
      </div>

      {/* Resolution Form Card */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-5">
        <div>
          <h2 className="font-heading text-base font-bold text-slate-900">Kết quả xử lý</h2>
          <p className="mt-0.5 text-xs text-slate-400 font-medium">
            Nhập kết quả và ảnh sau sửa chữa để xác nhận đã xử lý xong.
          </p>
        </div>

        {/* Mô tả kết quả */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Mô tả kết quả
            </label>
            <span
              className={`text-[11px] font-medium ${
                resolutionNote.length >= 10 ? 'text-emerald-600' : 'text-slate-400'
              }`}
            >
              {resolutionNote.length}/10 ký tự tối thiểu
            </span>
          </div>
          <textarea
            rows={4}
            required
            placeholder="VD: Đã thay gioăng ống cấp nước, siết lại khớp nối, thử áp lực 10 phút không rò."
            value={resolutionNote}
            onChange={(e) => setResolutionNote(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3.5 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {/* Vật tư sửa chữa */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-xs font-semibold text-slate-800">Vật tư sửa chữa</div>
              <div className="text-[11px] text-slate-400">Khai báo vật tư đã sử dụng nếu có.</div>
            </div>
            <button
              type="button"
              onClick={addPart}
              className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-blue-100 transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Thêm vật tư</span>
            </button>
          </div>

          {/* Parts list */}
          <div className="space-y-3">
            {parts.map((part, index) => (
              <div
                key={part.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    VẬT TƯ {String(index + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePart(part.id)}
                    aria-label="Xóa vật tư"
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tên vật tư
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Gioăng cao su"
                    value={part.name}
                    onChange={(e) => updatePart(part.id, 'name', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Đơn giá
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={part.unitPrice || ''}
                        onChange={(e) => updatePart(part.id, 'unitPrice', Number(e.target.value))}
                        placeholder="0"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-7 text-xs outline-none focus:border-brand-500 font-mono"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                        đ
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Số lượng
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={part.quantity || 1}
                      onChange={(e) => updatePart(part.id, 'quantity', Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500 font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tổng chi phí sửa chữa */}
          <div className="mt-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tổng chi phí sửa chữa
            </label>
            <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold text-slate-900">
              {totalCost.toLocaleString('vi-VN')} đ
            </div>
          </div>
        </div>

        {/* Ảnh sau sửa chữa */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Ảnh sau sửa chữa
          </label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handlePhotoUpload}
            accept="image/*"
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/40 p-5 text-center cursor-pointer hover:border-brand-500 hover:bg-blue-50/20 transition-colors"
          >
            {afterPhoto ? (
              <div className="flex flex-col items-center gap-1.5">
                <CheckCircle2 className="size-6 text-emerald-500" />
                <span className="text-xs font-semibold text-slate-800">Đã chụp ảnh hoàn thành</span>
                <span className="text-[11px] text-brand-600">Bấm để thay đổi</span>
              </div>
            ) : (
              <>
                <Camera className="size-6 text-slate-500 mb-1.5" />
                <div className="text-xs font-semibold text-slate-700">Chụp ảnh sau khi sửa</div>
              </>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={!isFormValid}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check className="size-4 stroke-[3]" />
            <span>Xác nhận đã xử lý xong</span>
          </button>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-400">
            Cần nhập kết quả (≥10 ký tự), khai báo đầy đủ vật tư đã thêm và chụp ảnh sau khi sửa.
          </p>
        </div>
      </form>
    </div>
  );
}
