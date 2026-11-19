import { Badge, Button } from "../common/UIElements";
import type { Ticket } from "../../types";

export function ReportTabView({
  tickets,
  onOpenNewModal,
}: {
  tickets: Ticket[];
  onOpenNewModal: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Báo hỏng trang thiết bị</h2>
          <p className="text-xs text-slate-500">
            Gửi sự cố thiết bị điện nước, điều hòa để kỹ thuật viên xử lý
          </p>
        </div>
        <Button
          label="Gửi báo hỏng mới"
          className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 cursor-pointer"
          onClick={onOpenNewModal}
        >
          + Báo hỏng thiết bị
        </Button>
      </div>

      <div className="grid gap-3">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-sm border border-slate-200 bg-white p-4 shadow-xs space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono text-2xs text-slate-400">
                  {t.id} · {t.createdAt}
                </span>
                <h3 className="font-bold text-sm text-slate-900 mt-0.5">{t.title}</h3>
              </div>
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
            </div>
            <p className="text-xs text-slate-600">{t.description}</p>
            {t.assignee && (
              <p className="text-2xs text-slate-500 pt-1 border-t border-slate-100">
                Thợ phụ trách: <strong className="text-slate-800">{t.assignee}</strong>
              </p>
            )}
            {t.resolution && (
              <p className="text-2xs text-emerald-700 bg-emerald-50 p-2 rounded-xs">
                Kết quả nghiệm thu: {t.resolution}
              </p>
            )}
          </div>
        ))}

        {tickets.length === 0 && (
          <div className="rounded-sm border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
            Hiện không có phiếu báo hỏng nào từ phòng của bạn.
          </div>
        )}
      </div>
    </div>
  );
}
