import { BedDouble, Car, Clock, RotateCw, ChevronRight } from 'lucide-react';

interface MyRoomTabProps {
  onOpenExtendContract: () => void;
  onOpenRoomTransfer: () => void;
  onOpenCheckout: () => void;
  onNavigateToVehicles: () => void;
}

export default function MyRoomTab({
  onOpenExtendContract,
  onOpenRoomTransfer,
  onOpenCheckout,
  onNavigateToVehicles,
}: MyRoomTabProps) {
  const roommates = [
    { name: 'Phạm Văn Hùng', bed: 'G01', avatar: 'VH' },
    { name: 'Lê Quang Minh', bed: 'G03', avatar: 'QM' },
    { name: 'Đỗ Anh Tuấn', bed: 'G04', avatar: 'AT' },
  ];

  const beds = [
    { code: 'G01', status: 'occupied' },
    { code: 'G02', status: 'current' },
    { code: 'G03', status: 'occupied' },
    { code: 'G04', status: 'occupied' },
    { code: 'G05', status: 'available' },
    { code: 'G06', status: 'available' },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
          Xin chào, Nam
        </h1>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Thông tin phòng ở, bạn cùng phòng và hợp đồng của bạn.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column (60%) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Hero Room Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 sm:p-7 text-white shadow-sm">
            {/* Background Decorative Rings/Wave */}
            <div className="pointer-events-none absolute -right-10 -top-10 size-60 rounded-full border border-white/10 ring-8 ring-white/5" />
            <div className="pointer-events-none absolute -right-20 -bottom-20 size-80 rounded-full border border-white/10" />

            <div className="relative z-10 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  PHÒNG ĐANG Ở
                </span>
                <div className="mt-2 text-4xl font-extrabold tracking-tight">
                  P.302 <span className="text-2xl font-semibold text-blue-200">· G02</span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-xs">
                <span className="size-2 rounded-full bg-emerald-500" />
                Đang cư trú
              </div>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-lg bg-white/15 px-3 py-1 backdrop-blur-xs">
                Tầng 3
              </span>
              <span className="rounded-lg bg-white/15 px-3 py-1 backdrop-blur-xs">
                Phòng Nam
              </span>
              <span className="rounded-lg bg-white/15 px-3 py-1 backdrop-blur-xs">
                4 / 6 giường
              </span>
            </div>
          </div>

          {/* Sơ đồ giường trong phòng */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h2 className="font-heading text-sm font-bold text-slate-900">
                Sơ đồ giường trong phòng
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-brand-600" />
                  <span>Giường của bạn</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-slate-400" />
                  <span>Đã có người</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span>Còn chỗ</span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-3">
              {beds.map((bed) => {
                if (bed.status === 'current') {
                  return (
                    <div
                      key={bed.code}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl bg-brand-600 p-4 text-white shadow-xs"
                    >
                      <BedDouble className="size-5" />
                      <span className="text-xs font-bold">{bed.code}</span>
                    </div>
                  );
                }
                if (bed.status === 'available') {
                  return (
                    <div
                      key={bed.code}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/20 p-4 text-emerald-600"
                    >
                      <BedDouble className="size-5 text-emerald-500" />
                      <span className="text-xs font-bold text-emerald-700">{bed.code}</span>
                    </div>
                  );
                }
                return (
                  <div
                    key={bed.code}
                    className="flex flex-col items-center justify-center gap-2 rounded-xl bg-slate-100/80 p-4 text-slate-500"
                  >
                    <BedDouble className="size-5 text-slate-400" />
                    <span className="text-xs font-bold text-slate-600">{bed.code}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bạn cùng phòng */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-heading text-sm font-bold text-slate-900">
                Bạn cùng phòng
              </h2>
              <p className="mt-0.5 text-xs text-slate-400 font-medium">
                3 thành viên cùng phòng với bạn
              </p>
            </div>

            <div className="mt-4 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <span>NGƯỜI THUÊ</span>
                <span>GIƯỜNG</span>
              </div>
              <div className="divide-y divide-slate-100">
                {roommates.map((mate) => (
                  <div key={mate.bed} className="flex items-center justify-between py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="grid size-8 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                        {mate.avatar}
                      </div>
                      <span className="text-xs font-semibold text-slate-800">
                        {mate.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {mate.bed}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (40%) */}
        <div className="space-y-6 lg:col-span-5">
          {/* Phương tiện của tôi */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <div className="grid size-9 place-items-center rounded-xl bg-blue-50 text-brand-600">
                <Car className="size-5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Đã cấp thẻ xe
              </span>
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-400">Phương tiện của tôi</div>
              <div className="mt-1 font-heading text-lg font-bold text-slate-900">
                59-X3 789.12
              </div>
              <div className="mt-0.5 text-xs text-slate-500 font-medium">
                Honda Air Blade 150cc · Xanh xám đen
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateToVehicles}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <span>Quản lý phương tiện</span>
              <ChevronRight className="size-3.5 text-slate-400" />
            </button>
          </div>

          {/* Hợp đồng */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-heading text-sm font-bold text-slate-900">Hợp đồng</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Đang hiệu lực
              </span>
            </div>

            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
              <Clock className="size-3 text-brand-600" />
              <span>Thời hạn: 1 Năm (Mặc định)</span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Mã hợp đồng</span>
                <span className="font-mono font-semibold text-slate-800">HD-2026-0187</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Thời hạn</span>
                <span className="font-semibold text-slate-800">01/09/2026 – 01/09/2027</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Còn lại</span>
                <span className="font-bold text-slate-900">312 ngày</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-400 font-medium">Tiền cọc 1.500.000 đ</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Đã nộp tiền
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={onOpenExtendContract}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors"
              >
                <RotateCw className="size-3.5" />
                <span>Gửi yêu cầu gia hạn</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenRoomTransfer}
                  className="rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Chuyển phòng
                </button>
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Trả phòng
                </button>
              </div>
            </div>
          </div>

          {/* Hồ sơ cá nhân */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="font-heading text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Hồ sơ cá nhân
            </h2>

            <div className="mt-3.5 space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <span className="text-slate-400 font-medium">Họ và tên</span>
                <span className="font-semibold text-slate-800 text-right">Nguyễn Hoàng Nam</span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-slate-400 font-medium">Giới tính</span>
                <span className="font-semibold text-slate-800">Nam</span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-slate-400 font-medium">Địa chỉ</span>
                <span className="font-semibold text-slate-800 text-right">Quận Bình Thạnh, TP.HCM</span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-slate-400 font-medium">Số điện thoại</span>
                <span className="font-mono font-semibold text-slate-800">0987 214 506</span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-slate-400 font-medium">CCCD</span>
                <span className="font-mono font-semibold text-slate-800">079203001187</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
