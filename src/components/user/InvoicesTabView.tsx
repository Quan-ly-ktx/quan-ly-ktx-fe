import { Badge, Button } from "../common/UIElements";
import { money } from "../../services/mockData";
import type { Invoice } from "../../types";

export function InvoicesTabView({
  invoices,
  onPay,
  onUploadProof,
}: {
  invoices: Invoice[];
  onPay: (inv: Invoice) => void;
  onUploadProof: (inv: Invoice) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Hóa đơn tiền phòng & Dịch vụ</h2>
          <p className="text-xs text-slate-500">
            Thanh toán qua mã VietQR hoặc tải lên ảnh chụp biên lai ngân hàng
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        {invoices.map((inv) => (
          <div key={inv.id} className="rounded-sm border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-2xs text-slate-400 block">{inv.id}</span>
                <h3 className="font-bold text-sm text-slate-900">Kỳ thanh toán: {inv.billingPeriod}</h3>
              </div>
              <Badge
                tone={
                  inv.status === "Đã thu"
                    ? "success"
                    : inv.status === "Chờ xác nhận"
                    ? "warning"
                    : "danger"
                }
              >
                {inv.status}
              </Badge>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              {inv.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.name}</span>
                  <span className="font-mono">{money(item.amount)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div>
                <span className="text-2xs text-slate-400">Tổng thanh toán:</span>
                <p className="font-mono font-bold text-base text-brand-700">{money(inv.amount)}</p>
              </div>

              {inv.status === "Nợ" && (
                <div className="flex gap-2">
                  <Button
                    label="Quét VietQR"
                    className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 flex items-center gap-1 cursor-pointer"
                    onClick={() => onPay(inv)}
                  >
                    <span>Quét mã VietQR</span>
                  </Button>
                  <Button
                    label="Tải ảnh biên lai"
                    className="h-8 px-3 rounded-sm border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    onClick={() => onUploadProof(inv)}
                  >
                    Tải biên lai
                  </Button>
                </div>
              )}

              {inv.status === "Chờ xác nhận" && (
                <span className="text-2xs font-semibold text-amber-600">
                  Đã tải minh chứng · Đang chờ BQL đối soát
                </span>
              )}

              {inv.status === "Đã thu" && (
                <span className="text-2xs font-mono text-emerald-600 font-bold">
                  Đã thanh toán ({inv.payment?.method})
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
