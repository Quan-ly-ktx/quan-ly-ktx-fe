import { Icon } from "../common/Icons";
import { Badge } from "../common/UIElements";
import { money } from "../../services/mockData";
import type { TenantRecord, ContractRecord } from "../../types";

export function RoomTabView({
  tenant,
  roommates,
  activeContract,
}: {
  tenant: TenantRecord;
  roommates: TenantRecord[];
  activeContract?: ContractRecord;
}) {
  return (
    <div className="space-y-4">
      {/* Room Hero Card */}
      <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="text-2xs font-bold uppercase tracking-wider text-brand-600">
              Phòng lưu trú của bạn
            </span>
            <h1 className="font-heading text-2xl font-bold text-slate-900 mt-0.5">
              Phòng {tenant.room} · {tenant.bed}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Tòa nhà KTX Hub · Cơ sở trung tâm · Phòng {tenant.gender}
            </p>
          </div>
          <Badge tone="success">Hợp đồng đang hiệu lực</Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-2xs text-slate-400 block">Giá thuê cơ bản</span>
            <span className="font-mono font-bold text-slate-900">
              {money(activeContract?.rent || 1800000)}/tháng
            </span>
          </div>
          <div>
            <span className="text-2xs text-slate-400 block">Tiền cọc giữ chỗ</span>
            <span className="font-mono font-bold text-slate-900">
              {money(tenant.deposit || 0)}
            </span>
          </div>
          <div>
            <span className="text-2xs text-slate-400 block">Ngày bắt đầu</span>
            <span className="font-mono text-slate-700">{tenant.start}</span>
          </div>
          <div>
            <span className="text-2xs text-slate-400 block">Hạn hợp đồng</span>
            <span className="font-mono text-slate-700">{tenant.end}</span>
          </div>
        </div>
      </div>

      {/* Roommates Roster */}
      <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="font-bold text-sm text-slate-900 mb-3">
          Bạn cùng phòng ({roommates.length + 1} người)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Self */}
          <div className="rounded-sm border border-brand-200 bg-brand-50/40 p-3 flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xs bg-brand-500 font-bold text-xs text-white">
              Tôi
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">{tenant.name} (Bạn)</p>
              <p className="text-2xs text-slate-500">
                {tenant.bed} · {tenant.school}
              </p>
            </div>
          </div>

          {/* Roommates */}
          {roommates.map((r) => (
            <div key={r.id} className="rounded-sm border border-slate-200 p-3 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xs bg-slate-100 font-bold text-xs text-slate-600">
                {r.name.slice(-2)}
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">{r.name}</p>
                <p className="text-2xs text-slate-500">
                  {r.bed} · {r.school}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dorm Manager Contact */}
      <div className="rounded-sm border border-slate-200 bg-white p-4 text-xs flex items-center justify-between">
        <div>
          <p className="font-bold text-slate-800">Quản lý cơ sở: Lê Thị Quản Lý</p>
          <p className="text-2xs text-slate-400">Trực tại Văn phòng tầng 1 · Hỗ trợ 24/7</p>
        </div>
        <a
          href="tel:0903112233"
          className="flex items-center gap-1.5 rounded-sm bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-200"
        >
          <Icon name="phone" className="size-3.5 text-slate-500" />
          <span>0903.112.233</span>
        </a>
      </div>
    </div>
  );
}
