import { useState, useRef } from 'react';
import {
  BedDouble,
  Camera,
  Send,
  CheckCircle2,
  X,
} from 'lucide-react';

interface Ticket {
  code: string;
  title: string;
  status: 'Đang sửa chữa' | 'Đã hoàn thành' | 'Tiếp nhận';
  priority: 'Khẩn cấp' | 'Cao' | 'Bình thường';
  category: string;
  time: string;
}

const ISSUE_TYPES = ['Điện', 'Nước', 'Điều hòa', 'Nội thất', 'Khác'];

const LOCATIONS = [
  'Tại giường ngủ cá nhân',
  'Khu vực vệ sinh trong phòng',
  'Khu vực ban công',
  'Thiết bị điện từ chung',
];

const PRIORITIES = [
  { label: 'Khẩn cấp', dotColor: 'bg-red-500' },
  { label: 'Cao', dotColor: 'bg-amber-500' },
  { label: 'Bình thường', dotColor: 'bg-brand-500' },
] as const;

export default function MaintenanceTab() {
  const [title, setTitle] = useState('');
  const [issueType, setIssueType] = useState('Điện');
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [priority, setPriority] = useState<'Khẩn cấp' | 'Cao' | 'Bình thường'>('Bình thường');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [roomTickets, setRoomTickets] = useState<Ticket[]>([
    {
      code: 'SC-1046',
      title: 'Quạt trần kêu to khi quay',
      status: 'Đang sửa chữa',
      priority: 'Bình thường',
      category: 'Điện',
      time: '22/10, 19:40',
    },
  ]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length && images.length + newUrls.length < 3; i++) {
        newUrls.push(URL.createObjectURL(files[i]));
      }
      setImages((prev) => [...prev, ...newUrls].slice(0, 3));
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || description.length < 10) return;

    const newTicket: Ticket = {
      code: `SC-${Math.floor(1000 + Math.random() * 9000)}`,
      title,
      status: 'Tiếp nhận',
      priority,
      category: issueType,
      time: 'Vừa xong',
    };

    setRoomTickets((prev) => [newTicket, ...prev]);
    setTitle('');
    setDescription('');
    setImages([]);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
          Báo hỏng vật tư
        </h1>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Gửi mô tả và hình ảnh để kỹ thuật viên xử lý nhanh nhất.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Form */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-7">
          {/* Room info bar */}
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs font-semibold text-slate-700">
            <BedDouble className="size-4 text-slate-500 shrink-0" />
            <span className="truncate">Phiếu gắn với phòng P.302 · giường G02</span>
          </div>

          {successMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>Gửi phiếu báo hỏng thành công! Kỹ thuật viên sẽ kiểm tra sớm.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Tiêu đề */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tiêu đề
              </label>
              <input
                type="text"
                required
                placeholder="VD: Quạt trần phát ra tiếng kêu"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* Loại sự cố */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Loại sự cố
              </label>
              <div className="flex flex-wrap gap-2">
                {ISSUE_TYPES.map((type) => {
                  const isSelected = issueType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setIssueType(type)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Vị trí hỏng hóc cụ thể */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vị trí hỏng hóc cụ thể
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 bg-white"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Mức độ ưu tiên */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mức độ ưu tiên
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {PRIORITIES.map((p) => {
                  const isSelected = priority === p.label;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setPriority(p.label)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-all ${
                        isSelected
                          ? 'border-brand-600 bg-blue-50/40 text-brand-700 ring-1 ring-brand-600'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`size-1.5 rounded-full ${p.dotColor}`} />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mô tả sự cố */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Mô tả sự cố
                </label>
                <span
                  className={`text-[11px] ${
                    description.length >= 10 ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                >
                  {description.length}/10 ký tự tối thiểu
                </span>
              </div>
              <textarea
                rows={4}
                required
                placeholder="VD: Quạt trần phát ra tiếng kêu to khi chạy tốc độ 2 và 3..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3.5 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* Hình ảnh hiện trạng */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Hình ảnh hiện trạng
                </label>
                <span className="text-[11px] text-slate-400">{images.length}/3 ảnh</span>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                multiple
                className="hidden"
              />

              <div
                onClick={() => {
                  if (images.length < 3) fileInputRef.current?.click();
                }}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/20 p-5 text-center transition-colors ${
                  images.length < 3
                    ? 'cursor-pointer hover:border-brand-500 hover:bg-blue-50/40'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <Camera className="size-6 text-brand-600 mb-1.5" />
                <div className="text-xs font-semibold text-slate-800">
                  Thêm ảnh từ máy hoặc camera
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  JPG, PNG · tối đa 3 ảnh
                </div>
              </div>

              {/* Uploaded images previews */}
              {images.length > 0 && (
                <div className="mt-3 flex gap-2">
                  {images.map((url, idx) => (
                    <div key={idx} className="relative size-16 rounded-lg overflow-hidden border border-slate-200">
                      <img src={url} alt={`Ảnh ${idx + 1}`} className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={description.length < 10 || !title.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-3.5" />
              <span>Gửi phiếu báo hỏng</span>
            </button>
          </form>
        </div>

        {/* Right Column: Recent Room Tickets */}
        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="font-heading text-sm font-bold text-slate-900">
              Phiếu của phòng
            </h2>
            <p className="mt-0.5 text-xs text-slate-400 font-medium">
              {roomTickets.length} phiếu gần đây
            </p>

            <div className="mt-4 space-y-3">
              {roomTickets.map((t) => (
                <div
                  key={t.code}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-all hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      {t.code}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                      {t.status}
                    </span>
                  </div>

                  <h3 className="mt-2 text-xs font-bold text-slate-800">
                    {t.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{t.category} · {t.time}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-bold text-brand-700">
                      <span className="size-1 rounded-full bg-brand-500" />
                      {t.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
