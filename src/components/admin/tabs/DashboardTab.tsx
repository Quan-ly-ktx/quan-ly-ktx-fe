import {
  BedDouble,
  Wallet,
  AlertTriangle,
  Wrench,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  ClipboardList,
  FileSignature,
  UserPlus,
  Building2,
  type LucideIcon,
} from 'lucide-react';
import type { ActivityItem, FloorOccupancy, Invoice, MaintenanceTicket, Room, RevenuePoint } from '../types';
import { FLOOR_OCCUPANCY, REVENUE_TREND, RECENT_ACTIVITIES } from '../mockData';
import { formatMoney, formatMoneyShort } from '../../../utils/format';

type KpiCardProps = {
  icon: LucideIcon;
  iconClass: string;
  label: string;
  value: string;
  sub: React.ReactNode;
  onClick?: () => void;
};

function KpiCard({ icon: Icon, iconClass, label, value, sub, onClick }: KpiCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-xs transition-all hover:border-brand-200 hover:shadow-md sm:p-5"
    >
      <div className="flex items-center justify-between">
        <div className={`grid size-9 place-items-center rounded-xl ${iconClass}`}>
          <Icon className="size-4.5" />
        </div>
        <ArrowUpRight className="size-4 text-slate-300 transition-colors group-hover:text-brand-500" />
      </div>
      <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-1 font-heading text-xl font-extrabold text-slate-900 sm:text-2xl">{value}</div>
      <div className="mt-1 text-[11px] font-medium text-slate-500">{sub}</div>
    </button>
  );
}

function OccupancyByFloor({ data }: { data: FloorOccupancy[] }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-sm font-bold text-slate-900">Tỷ lệ lấp đầy theo tầng</h3>
        <Building2 className="size-4 text-slate-300" />
      </div>
      <div className="mt-4 space-y-3.5">
        {data.map((f) => (
          <div key={f.floor}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{f.floor}</span>
              <span className="font-medium text-slate-500">
                {f.rate.toFixed(0)}% ({f.occupied}/{f.total})
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${f.rate}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const max = Math.max(...data.map((d) => d.roomFee + d.utilities));
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-slate-900">Doanh thu theo kỳ</h3>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-brand-600" /> Tiền phòng
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-brand-200" /> Điện/nước
          </span>
        </div>
      </div>
      <div className="mt-4 flex h-40 items-end gap-3 sm:gap-5">
        {data.map((d) => {
          const total = d.roomFee + d.utilities;
          const roomH = (d.roomFee / max) * 100;
          const utilH = (d.utilities / max) * 100;
          const isCurrent = d.month === 'T10';
          return (
            <div key={d.month} className="flex flex-1 flex-col items-center gap-1.5">
              <span className={`text-[10px] font-bold ${isCurrent ? 'text-brand-600' : 'text-slate-400'}`}>
                {formatMoneyShort(total)}
              </span>
              <div className="flex w-full max-w-14 flex-col-reverse overflow-hidden rounded-t-lg" style={{ height: '7rem' }}>
                <div
                  className={`${isCurrent ? 'bg-brand-600' : 'bg-brand-500/70'} w-full rounded-t-md transition-all`}
                  style={{ height: `${roomH}%` }}
                  title={`Tiền phòng: ${formatMoney(d.roomFee)}`}
                />
                <div
                  className="w-full bg-brand-200"
                  style={{ height: `${utilH}%` }}
                  title={`Điện/nước: ${formatMoney(d.utilities)}`}
                />
              </div>
              <span className={`text-[11px] font-semibold ${isCurrent ? 'text-brand-700' : 'text-slate-500'}`}>
                {d.month}
                {isCurrent && <span className="ml-1 text-[9px] font-bold uppercase text-brand-500">(Hiện tại)</span>}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const ACTIVITY_ICONS: Record<ActivityItem['icon'], LucideIcon> = {
  invoice: FileText,
  ticket: ClipboardList,
  contract: FileSignature,
  student: UserPlus,
  room: BedDouble,
};

interface DashboardTabProps {
  rooms: Room[];
  invoices: Invoice[];
  tickets: MaintenanceTicket[];
  onNavigate: (tab: 'rooms' | 'invoices' | 'maintenance') => void;
}

export default function DashboardTab({ rooms, invoices, tickets, onNavigate }: DashboardTabProps) {
  const totalBeds = rooms.reduce((sum, r) => sum + r.totalBeds, 0);
  const occupiedBeds = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);
  const occupancyRate = totalBeds > 0 ? (occupiedBeds / totalBeds) * 100 : 0;

  const monthInvoices = invoices.filter((i) => i.month === '10/2026');
  const expectedRevenue = monthInvoices.reduce((sum, i) => sum + i.total, 0);
  const collectedRevenue = monthInvoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + i.total, 0);
  const collectionPercent = expectedRevenue > 0 ? (collectedRevenue / expectedRevenue) * 100 : 0;

  const overdueInvoices = invoices.filter((i) => i.status === 'overdue');
  const overdueAmount = overdueInvoices.reduce((sum, i) => sum + i.total, 0);

  const newTickets = tickets.filter((t) => t.status === 'new');
  const urgentTickets = tickets.filter((t) => t.priority === 'Khẩn cấp' && t.status !== 'completed');

  return (
    <div className="space-y-5">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
        <KpiCard
          icon={BedDouble}
          iconClass="bg-brand-50 text-brand-600"
          label="Tổng sức chứa"
          value={`${occupiedBeds}/${totalBeds} giường`}
          sub={
            <span>
              Lấp đầy: <span className="font-bold text-brand-600">{occupancyRate.toFixed(1)}%</span>
              <span className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                <ArrowUpRight className="size-3" /> +3.2% so tháng trước
              </span>
            </span>
          }
          onClick={() => onNavigate('rooms')}
        />
        <KpiCard
          icon={Wallet}
          iconClass="bg-emerald-50 text-emerald-600"
          label="Doanh thu tháng 10/2026"
          value={formatMoney(expectedRevenue)}
          sub={
            <span>
              Đã thu: <span className="font-bold text-emerald-600">{collectionPercent.toFixed(0)}%</span>
              <span className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-red-500">
                <ArrowDownRight className="size-3" /> -4.1% dự kiến
              </span>
            </span>
          }
          onClick={() => onNavigate('invoices')}
        />
        <KpiCard
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600"
          label="Nợ phí quá hạn"
          value={`${overdueInvoices.length} sinh viên`}
          sub={
            <span>
              Tổng: <span className="font-bold text-red-600">{formatMoney(overdueAmount)}</span>
            </span>
          }
          onClick={() => onNavigate('invoices')}
        />
        <KpiCard
          icon={Wrench}
          iconClass="bg-amber-50 text-amber-600"
          label="Sự cố đang chờ"
          value={`${newTickets.length} phiếu mới`}
          sub={
            <span>
              <span className="font-bold text-red-600">{urgentTickets.length} khẩn cấp</span> cần điều phối
            </span>
          }
          onClick={() => onNavigate('maintenance')}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <OccupancyByFloor data={FLOOR_OCCUPANCY} />
        </div>
        <div className="lg:col-span-3">
          <RevenueChart data={REVENUE_TREND} />
        </div>
      </div>

      {/* Operational summaries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Overdue debtors */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 p-4">
            <h3 className="font-heading text-sm font-bold text-slate-900">Cảnh báo nợ tiền quá hạn</h3>
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-600">
              {overdueInvoices.length} hóa đơn
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-2.5">MSSV</th>
                  <th className="px-4 py-2.5">Sinh viên</th>
                  <th className="px-4 py-2.5">Phòng</th>
                  <th className="px-4 py-2.5 text-right">Số tiền</th>
                  <th className="px-4 py-2.5 text-right">Quá hạn</th>
                </tr>
              </thead>
              <tbody>
                {overdueInvoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-4 py-2.5 font-mono font-medium text-slate-600">{inv.mssv}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{inv.studentName}</td>
                    <td className="px-4 py-2.5 text-slate-500">{inv.roomBed}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-red-600">{formatMoney(inv.total)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-500">{inv.overdueDays} ngày</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 p-3">
            <button
              type="button"
              className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800"
            >
              Gửi thông báo nhắc nợ hàng loạt
            </button>
          </div>
        </section>

        {/* Pending tickets + recent activity */}
        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <h3 className="font-heading text-sm font-bold text-slate-900">Yêu cầu sửa chữa chờ tiếp nhận</h3>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-600">
                {newTickets.length} phiếu
              </span>
            </div>
            <ul className="divide-y divide-slate-50">
              {newTickets.slice(0, 3).map((t) => (
                <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      t.priority === 'Khẩn cấp'
                        ? 'bg-red-50 text-red-600'
                        : t.priority === 'Cao'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {t.priority}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-slate-800">
                      {t.id} · {t.roomBed}
                    </div>
                    <div className="truncate text-[11px] text-slate-400">{t.title}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-slate-100 p-3">
              <button
                type="button"
                onClick={() => onNavigate('maintenance')}
                className="w-full rounded-xl border border-brand-200 bg-brand-50 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-100"
              >
                Điều phối thợ ngay
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
            <h3 className="font-heading text-sm font-bold text-slate-900">Hoạt động gần đây</h3>
            <ul className="mt-3 space-y-3">
              {RECENT_ACTIVITIES.map((a) => {
                const Icon = ACTIVITY_ICONS[a.icon];
                return (
                  <li key={a.id} className="flex items-start gap-3">
                    <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                      <Icon className="size-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-slate-800">{a.title}</div>
                      <div className="truncate text-[11px] text-slate-400">{a.description}</div>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">{a.time}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
