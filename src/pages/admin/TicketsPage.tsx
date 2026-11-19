import { useState, useEffect } from "react";
import { PageHeader, Badge, PriorityTag } from "../../components/common/UIElements";
import { mockStore, money } from "../../services/mockData";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function TicketsPage() {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const tickets = snapshot.tickets;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Vận hành kỹ thuật"
        title="Danh sách Sự cố Kỹ thuật"
        description="Theo dõi xử lý báo hỏng từ sinh viên, phân công kỹ thuật viên và kiểm tra chi phí vật tư sửa chữa"
      />

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Mã phiếu</th>
              <th className={th}>Tiêu đề sự cố</th>
              <th className={th}>Vị trí</th>
              <th className={th}>Người báo</th>
              <th className={th}>Độ ưu tiên</th>
              <th className={th}>Kỹ thuật viên</th>
              <th className={th}>Chi phí vật tư</th>
              <th className={th}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className={`${td} font-mono font-bold text-slate-900`}>{t.id}</td>
                <td className={td}>
                  <p className="font-bold text-slate-900">{t.title}</p>
                  <p className="text-2xs text-slate-500 line-clamp-1">{t.description}</p>
                </td>
                <td className={td}>P.{t.room} {t.bed ? `(${t.bed})` : ""}</td>
                <td className={td}>
                  <p className="text-xs text-slate-700">{t.reporter}</p>
                  <p className="text-2xs text-slate-400">{t.phone}</p>
                </td>
                <td className={td}>
                  <PriorityTag priority={t.priority} />
                </td>
                <td className={td}>{t.assignee || "Chưa phân công"}</td>
                <td className={`${td} font-mono font-bold text-slate-800`}>
                  {t.cost ? money(t.cost) : "—"}
                </td>
                <td className={td}>
                  <Badge
                    tone={
                      t.status === "Hoàn thành"
                        ? "success"
                        : t.status === "Đang xử lý"
                        ? "warning"
                        : "brand"
                    }
                  >
                    {t.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
