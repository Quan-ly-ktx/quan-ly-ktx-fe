import { Badge, Button } from "../common/UIElements";
import type { TenantVehicle } from "../../types";

export function VehiclesTabView({
  vehicles,
  onRegister,
  onChangeVehicle,
}: {
  vehicles: TenantVehicle[];
  onRegister: () => void;
  onChangeVehicle: (v: TenantVehicle) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Phương tiện & Thẻ gửi xe</h2>
          <p className="text-xs text-slate-500">
            Quản lý xe đã đăng ký và yêu cầu đổi xe giữ thẻ cũ (BR-10)
          </p>
        </div>
        <Button
          label="Đăng ký xe mới"
          className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 cursor-pointer"
          onClick={onRegister}
        >
          + Đăng ký gửi xe
        </Button>
      </div>

      <div className="grid gap-3">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="rounded-sm border border-slate-200 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-slate-900">{v.plate}</span>
                <Badge
                  tone={
                    v.status === "ACTIVE"
                      ? "success"
                      : v.status === "PENDING"
                      ? "warning"
                      : "danger"
                  }
                >
                  {v.status === "ACTIVE"
                    ? "Đang gửi"
                    : v.status === "PENDING"
                    ? "Chờ duyệt cấp thẻ"
                    : "Đã thu hồi"}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {v.brand} ({v.type})
              </p>
              <p className="text-2xs text-slate-400 mt-1">
                Mã thẻ xe vật lý:{" "}
                <strong className="font-mono text-brand-700">
                  {v.cardCode || "Chưa cấp"}
                </strong>
              </p>
            </div>

            {v.status === "ACTIVE" && (
              <Button
                label="Đổi xe giữ thẻ"
                className="h-8 px-3 rounded-sm border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 shrink-0 cursor-pointer"
                onClick={() => onChangeVehicle(v)}
              >
                Yêu cầu đổi xe giữ thẻ
              </Button>
            )}
          </div>
        ))}

        {vehicles.length === 0 && (
          <div className="rounded-sm border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
            Bạn chưa đăng ký phương tiện nào tại KTX.
          </div>
        )}
      </div>
    </div>
  );
}
