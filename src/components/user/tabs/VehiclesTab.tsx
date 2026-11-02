import { useState } from 'react';
import { Plus, Image as ImageIcon } from 'lucide-react';
import RegisterVehicleModal from '../modals/RegisterVehicleModal';

interface Vehicle {
  plateNumber: string;
  cardCode?: string;
  status: 'active' | 'pending';
  brandModel: string;
  color: string;
  vehicleType: string;
  hasTwoSidedCards: boolean;
}

export default function VehiclesTab() {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([
    {
      plateNumber: '59-X3 789.12',
      cardCode: 'THE-0187',
      status: 'active',
      brandModel: 'Honda Air Blade 150cc',
      color: 'Xanh xám đen',
      vehicleType: 'Xe tay ga',
      hasTwoSidedCards: true,
    },
  ]);

  const handleRegisterNewVehicle = (data: {
    plateNumber: string;
    vehicleType: string;
    brandModel: string;
    color: string;
  }) => {
    setVehicles((prev) => [
      ...prev,
      {
        plateNumber: data.plateNumber,
        status: 'pending',
        brandModel: data.brandModel || 'Chưa cập nhật',
        color: data.color || 'Chưa cập nhật',
        vehicleType: data.vehicleType,
        hasTwoSidedCards: true,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
            STU-08 · PHƯƠNG TIỆN
          </span>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-slate-900">
            Quản lý phương tiện cá nhân
          </h1>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Khai báo xe máy và tải ảnh cà vẹt để Ban quản lý đối soát, cấp thẻ giữ xe.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsRegisterOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors w-fit"
        >
          <Plus className="size-4" />
          <span>Đăng ký xe mới</span>
        </button>
      </div>

      {/* Vehicles List */}
      <div className="space-y-4">
        {vehicles.map((v) => (
          <div
            key={v.plateNumber}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="inline-flex items-center rounded-xl border-2 border-slate-900 bg-white px-4 py-1.5 font-mono text-base font-extrabold tracking-wider text-slate-900 shadow-2xs">
                {v.plateNumber}
              </div>

              {v.status === 'active' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 w-fit">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Đã cấp thẻ xe · {v.cardCode}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 w-fit">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  Chờ duyệt thẻ xe
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <div className="text-slate-400 font-medium">Hãng & dòng xe</div>
                <div className="mt-1 font-semibold text-slate-800">{v.brandModel}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Màu sơn</div>
                <div className="mt-1 font-semibold text-slate-800">{v.color}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Phân loại</div>
                <div className="mt-1 font-semibold text-slate-800">{v.vehicleType}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Cà vẹt xe</div>
                <div className="mt-1 inline-flex items-center gap-1.5 font-semibold text-brand-600">
                  <ImageIcon className="size-3.5" />
                  <span>{v.hasTwoSidedCards ? 'Đủ 2 mặt' : 'Chưa tải ảnh'}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <RegisterVehicleModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSubmit={handleRegisterNewVehicle}
      />
    </div>
  );
}
