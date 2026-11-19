import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../components/common/Icons";
import {
  mockStore,
  money,
  calculateFinancialSummary,
  DEMO_DASHBOARD_DATA,
} from "../../services/mockData";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [year, setYear] = useState("2026");

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const summary = calculateFinancialSummary("2026-03");
  const totalBeds = snapshot.rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = snapshot.rooms.reduce(
    (acc, r) => acc + r.slots.filter((s) => s.status === "Đang ở").length,
    0
  );
  const occupancyRate = totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(1) : "0";
  const openTicketsCount = snapshot.tickets.filter((t) => t.status !== "Hoàn thành").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-bold text-slate-900">Bảng điều khiển tổng quan</h1>
          <p className="text-xs text-slate-500">
            Tổng hợp dữ liệu vận hành & tài chính kỳ tháng 03/2026
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Năm phân tích:</span>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="h-8 rounded-sm border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-500"
          >
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className={`${card} p-4.5 cursor-pointer hover:border-slate-300 transition-colors`}
          onClick={() => navigate("/admin/finance")}
        >
          <div className="flex items-center justify-between">
            <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Doanh thu thực thu</span>
            <span className="grid size-7 place-items-center rounded-xs bg-emerald-50 text-emerald-600">
              <Icon name="wallet" className="size-3.5" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 font-mono">{money(summary.collectedRevenue)}</p>
          <p className="mt-1 text-2xs text-slate-400">
            Còn nợ: <span className="font-mono text-red-600 font-bold">{money(summary.debtRevenue)}</span>
          </p>
        </div>

        <div
          className={`${card} p-4.5 cursor-pointer hover:border-slate-300 transition-colors`}
          onClick={() => navigate("/admin/rooms")}
        >
          <div className="flex items-center justify-between">
            <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Tỷ lệ lấp đầy</span>
            <span className="grid size-7 place-items-center rounded-xs bg-brand-50 text-brand-600">
              <Icon name="bed" className="size-3.5" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 font-mono">{occupancyRate}%</p>
          <p className="mt-1 text-2xs text-slate-400">
            Đã ở: <strong className="text-slate-700">{occupiedBeds}</strong> / {totalBeds} giường
          </p>
        </div>

        <div
          className={`${card} p-4.5 cursor-pointer hover:border-slate-300 transition-colors`}
          onClick={() => navigate("/admin/rooms")}
        >
          <div className="flex items-center justify-between">
            <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Giường trống sẵn sàng</span>
            <span className="grid size-7 place-items-center rounded-xs bg-blue-50 text-brand-600">
              <Icon name="grid" className="size-3.5" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 font-mono">{totalBeds - occupiedBeds} chỗ</p>
          <p className="mt-1 text-2xs text-emerald-600 font-semibold">Sẵn sàng nhận khách ngay</p>
        </div>

        <div
          className={`${card} p-4.5 cursor-pointer hover:border-slate-300 transition-colors`}
          onClick={() => navigate("/admin/tickets")}
        >
          <div className="flex items-center justify-between">
            <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Sự cố đang mở</span>
            <span className="grid size-7 place-items-center rounded-xs bg-amber-50 text-amber-600">
              <Icon name="tools" className="size-3.5" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 font-mono">{openTicketsCount} phiếu</p>
          <p className="mt-1 text-2xs text-amber-600 font-semibold">Cần điều phối & nghiệm thu</p>
        </div>
      </div>

      {/* 4 Analytical Charts */}
      <div className={`${card} p-5 space-y-4`}>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-heading text-sm font-bold text-slate-900">Biểu đồ phân tích vận hành & tài chính</h2>
            <p className="text-2xs text-slate-400">Năm phân tích: {year}</p>
          </div>
          <span className="rounded-xs bg-brand-50 border border-brand-200 px-2 py-0.5 text-2xs font-semibold text-brand-700">
            Dữ liệu biểu đồ minh họa Prototype (FR-20)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 1 */}
          <div className="rounded-sm border border-slate-100 bg-slate-50/50 p-4">
            <h3 className="font-bold text-xs text-slate-800 mb-3">1. Tỷ lệ lấp đầy theo tòa nhà</h3>
            <div className="space-y-3">
              {DEMO_DASHBOARD_DATA.occupancyByTower.map((t) => (
                <div key={t.tower} className="space-y-1">
                  <div className="flex justify-between text-2xs font-semibold">
                    <span>{t.tower} ({t.occupied}/{t.totalBeds} giường)</span>
                    <span className="font-mono text-brand-700 font-bold">{t.rate}%</span>
                  </div>
                  <div className="h-2 w-full rounded-xs bg-slate-200 overflow-hidden">
                    <div className="h-full bg-brand-600 rounded-xs transition-all" style={{ width: `${t.rate}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 2 */}
          <div className="rounded-sm border border-slate-100 bg-slate-50/50 p-4">
            <h3 className="font-bold text-xs text-slate-800 mb-3">2. Cơ cấu doanh thu theo dịch vụ</h3>
            <div className="space-y-2.5">
              {DEMO_DASHBOARD_DATA.revenueByService.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-2xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-brand-500" />
                    <span className="font-medium text-slate-700">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-slate-400">{s.percent}%</span>
                    <span className="font-bold text-slate-900">{money(s.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 3 */}
          <div className="rounded-sm border border-slate-100 bg-slate-50/50 p-4 lg:col-span-2">
            <h3 className="font-bold text-xs text-slate-800 mb-2">3. Doanh thu & Chi phí 12 tháng gần nhất</h3>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-2">
              {DEMO_DASHBOARD_DATA.monthlyFinances12M.map((m) => (
                <div key={m.month} className="text-center">
                  <div className="h-24 flex items-end justify-center gap-1 bg-white p-1 rounded-xs border border-slate-200">
                    <div
                      className="w-2.5 bg-brand-600 rounded-xs"
                      style={{ height: `${(m.revenue / 32000000) * 100}%` }}
                      title={`Thu: ${money(m.revenue)}`}
                    />
                    <div
                      className="w-2.5 bg-red-400 rounded-xs"
                      style={{ height: `${(m.expense / 32000000) * 100}%` }}
                      title={`Chi: ${money(m.expense)}`}
                    />
                  </div>
                  <span className="mt-1 block text-[10px] font-mono text-slate-400">{m.month}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-center gap-4 text-2xs">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-xs bg-brand-600" /> Doanh thu</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-xs bg-red-400" /> Chi phí</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
