import { useState, useRef } from 'react';
import Modal from '../../common/Modal';
import { Camera, CheckCircle2, Image as ImageIcon } from 'lucide-react';

interface RegisterVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    plateNumber: string;
    vehicleType: string;
    brandModel: string;
    color: string;
    frontCardUrl?: string;
    backCardUrl?: string;
  }) => void;
}

const VEHICLE_TYPES = ['Xe tay ga', 'Xe số', 'Xe máy điện', 'Xe côn tay'];

export default function RegisterVehicleModal({
  isOpen,
  onClose,
  onSubmit,
}: RegisterVehicleModalProps) {
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Xe tay ga');
  const [brandModel, setBrandModel] = useState('');
  const [color, setColor] = useState('');
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  const handleFrontFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFrontImage(URL.createObjectURL(file));
    }
  };

  const handleBackFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBackImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plateNumber.trim()) return;

    onSubmit({
      plateNumber,
      vehicleType,
      brandModel,
      color,
      frontCardUrl: frontImage || undefined,
      backCardUrl: backImage || undefined,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Khai báo xe máy mới"
      description="Cung cấp đủ thông tin và ảnh cà vẹt hai mặt để được xét duyệt."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="p-6 pt-5 space-y-4">
        {/* Biển số xe */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Biển số xe máy
          </label>
          <input
            type="text"
            required
            placeholder="VD: 59-X3 789.12"
            value={plateNumber}
            onChange={(e) => setPlateNumber(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {/* Phân loại xe */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phân loại xe
          </label>
          <div className="flex flex-wrap gap-2">
            {VEHICLE_TYPES.map((type) => {
              const isSelected = vehicleType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setVehicleType(type)}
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

        {/* Hãng & dòng xe, Màu sơn */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Hãng & dòng xe
            </label>
            <input
              type="text"
              placeholder="Honda Air Blade"
              value={brandModel}
              onChange={(e) => setBrandModel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Màu sơn
            </label>
            <input
              type="text"
              placeholder="Đen nhám"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* 2 Upload Areas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <input
            type="file"
            ref={frontInputRef}
            onChange={handleFrontFile}
            accept="image/*"
            className="hidden"
          />
          <input
            type="file"
            ref={backInputRef}
            onChange={handleBackFile}
            accept="image/*"
            className="hidden"
          />

          {/* Mặt trước */}
          <div
            onClick={() => frontInputRef.current?.click()}
            className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/20 p-5 text-center cursor-pointer hover:border-brand-500 hover:bg-blue-50/40 transition-colors"
          >
            {frontImage ? (
              <div className="flex flex-col items-center gap-1.5">
                <CheckCircle2 className="size-6 text-emerald-500" />
                <span className="text-xs font-medium text-slate-700">Đã chọn ảnh mặt trước</span>
                <span className="text-[11px] text-brand-600">Bấm để thay đổi</span>
              </div>
            ) : (
              <>
                <div className="grid size-9 place-items-center rounded-full bg-blue-50 text-brand-600 mb-2">
                  <Camera className="size-5" />
                </div>
                <div className="text-xs font-semibold text-slate-800">Mặt trước cà vẹt</div>
                <div className="mt-0.5 text-[11px] text-slate-400">Bấm để chọn hoặc chụp ảnh</div>
              </>
            )}
          </div>

          {/* Mặt sau */}
          <div
            onClick={() => backInputRef.current?.click()}
            className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/20 p-5 text-center cursor-pointer hover:border-brand-500 hover:bg-blue-50/40 transition-colors"
          >
            {backImage ? (
              <div className="flex flex-col items-center gap-1.5">
                <CheckCircle2 className="size-6 text-emerald-500" />
                <span className="text-xs font-medium text-slate-700">Đã chọn ảnh mặt sau</span>
                <span className="text-[11px] text-brand-600">Bấm để thay đổi</span>
              </div>
            ) : (
              <>
                <div className="grid size-9 place-items-center rounded-full bg-blue-50 text-brand-600 mb-2">
                  <ImageIcon className="size-5" />
                </div>
                <div className="text-xs font-semibold text-slate-800">Mặt sau cà vẹt</div>
                <div className="mt-0.5 text-[11px] text-slate-400">Bấm để chọn hoặc chụp ảnh</div>
              </>
            )}
          </div>
        </div>

        {/* Notice info banner */}
        <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3 text-[12px] leading-relaxed text-blue-700">
          Ảnh cần rõ nét, không lóa sáng, nhìn rõ tên chủ xe, biển số, số khung và số máy.
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-brand hover:bg-brand-700 transition-colors"
          >
            Gửi thông tin đăng ký xe
          </button>
        </div>
      </form>
    </Modal>
  );
}
