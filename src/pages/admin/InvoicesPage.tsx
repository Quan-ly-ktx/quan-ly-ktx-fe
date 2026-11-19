import { useState, useEffect } from "react";
import { Icon } from "../../components/common/Icons";
import { Modal } from "../../components/common/Modal";
import { Button, PageHeader, Badge } from "../../components/common/UIElements";
import {
  mockStore,
  money,
  issueBatchInvoices,
  rejectInvoiceProof,
  confirmInvoiceProof,
  confirmCashPayment,
} from "../../services/mockData";
import type { Invoice } from "../../types";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function InvoicesPage({
  showToast = () => {},
}: {
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [tab, setTab] = useState<"all" | "proof" | "pending">("all");
  const [period, setPeriod] = useState("2026-03");
  const [selectedProof, setSelectedProof] = useState<Invoice | null>(null);
  const [cashInvoice, setCashInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const invoices = snapshot.invoices;

  const filtered = invoices.filter((i) => {
    if (i.billingPeriod !== period) return false;
    if (tab === "proof") return i.status === "Chờ xác nhận";
    if (tab === "pending") return i.status === "Nợ";
    return true;
  });

  const handleBatchIssue = () => {
    const created = issueBatchInvoices(period);
    if (created.length > 0) {
      showToast(`Đã phát hành hàng loạt ${created.length} hóa đơn kỳ ${period}.`);
    } else {
      showToast(`Tất cả hợp đồng đã có hóa đơn kỳ ${period}.`);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Thu phí lưu trú"
        title="Quản lý Hóa đơn & Đối soát VietQR"
        description="Hóa đơn phát hành tự động ngày 25, thanh toán qua mã VietQR động, duyệt minh chứng chuyển khoản và thu tiền mặt"
        actions={
          <Button
            label="Phát hành batch ngày 25"
            className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 flex items-center gap-1.5 cursor-pointer"
            onClick={handleBatchIssue}
          >
            <Icon name="refresh" className="size-3" />
            <span>Chạy batch hóa đơn ngày 25</span>
          </Button>
        }
      />

      {/* Tabs & Period filter */}
      <div className={`${card} p-3 flex flex-wrap items-center justify-between gap-3`}>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer ${
              tab === "all" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả hóa đơn
          </button>
          <button
            type="button"
            onClick={() => setTab("proof")}
            className={`px-3 py-1.5 rounded-xs text-xs font-semibold relative cursor-pointer ${
              tab === "proof" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Chờ xác nhận biên lai
            {invoices.filter((i) => i.status === "Chờ xác nhận").length > 0 && (
              <span className="ml-1.5 rounded-full bg-red-600 text-white px-1.5 py-0.2 text-2xs font-bold">
                {invoices.filter((i) => i.status === "Chờ xác nhận").length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("pending")}
            className={`px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer ${
              tab === "pending" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Chưa thu / Quá hạn
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">Chọn kỳ:</label>
          <input
            type="month"
            className="h-8 rounded-sm border border-slate-200 px-2 text-xs font-mono outline-none focus:border-brand-500"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </div>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Mã HĐ</th>
              <th className={th}>Người thuê</th>
              <th className={th}>Phòng</th>
              <th className={th}>Tổng tiền</th>
              <th className={th}>Hạn nộp</th>
              <th className={th}>Trạng thái</th>
              <th className={th}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50">
                <td className={`${td} font-mono font-bold text-slate-900`}>{inv.id}</td>
                <td className={td}>
                  <p className="font-semibold text-slate-900">{inv.tenant}</p>
                  <p className="text-2xs text-slate-400">Kỳ: {inv.billingPeriod}</p>
                </td>
                <td className={td}>P.{inv.room} · {inv.bed}</td>
                <td className={`${td} font-mono font-bold text-slate-900`}>{money(inv.amount)}</td>
                <td className={`${td} font-mono text-2xs text-slate-600`}>{inv.due}</td>
                <td className={td}>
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
                </td>
                <td className={td}>
                  {inv.status === "Chờ xác nhận" ? (
                    <button
                      type="button"
                      onClick={() => setSelectedProof(inv)}
                      className="text-xs font-bold text-amber-600 hover:text-amber-700 underline cursor-pointer"
                    >
                      Duyệt biên lai
                    </button>
                  ) : inv.status === "Nợ" ? (
                    <button
                      type="button"
                      onClick={() => setCashInvoice(inv)}
                      className="text-2xs font-semibold text-brand-600 hover:text-brand-700 border border-brand-200 bg-brand-50 rounded-xs px-2 py-1 cursor-pointer"
                    >
                      Thu tiền mặt
                    </button>
                  ) : (
                    <span className="text-2xs text-slate-400 font-mono">
                      {inv.payment?.method} ({inv.payment?.paidAt?.slice(0, 10)})
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedProof && (
        <ProofModal
          invoice={selectedProof}
          onClose={() => setSelectedProof(null)}
          showToast={showToast}
        />
      )}

      {cashInvoice && (
        <CashModal
          invoice={cashInvoice}
          onClose={() => setCashInvoice(null)}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function ProofModal({
  invoice,
  onClose,
  showToast,
}: {
  invoice: Invoice;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  return (
    <Modal title={`Minh chứng chuyển khoản - ${invoice.id}`} onClose={onClose}>
      <div className="p-5 text-xs space-y-3">
        <div className="flex justify-between items-center text-slate-700">
          <span>Người thuê: <strong>{invoice.tenant}</strong></span>
          <span className="font-mono font-bold text-brand-700">{money(invoice.amount)}</span>
        </div>
        <p className="text-2xs text-slate-400">Thời gian gửi: {invoice.payment?.proofUploadedAt}</p>

        <div className="rounded-sm border border-slate-200 overflow-hidden bg-slate-100 flex justify-center p-2">
          <img
            src={invoice.payment?.proofUrl}
            alt="Biên lai ngân hàng"
            className="max-h-64 object-contain rounded-xs shadow-xs"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            label="Từ chối"
            className="h-9 px-4 rounded-sm border border-red-200 text-red-600 hover:bg-red-50"
            onClick={() => {
              rejectInvoiceProof(invoice.id);
              showToast(`Đã từ chối minh chứng của ${invoice.id}.`);
              onClose();
            }}
          >
            Từ chối minh chứng
          </Button>
          <Button
            label="Xác nhận đã nhận tiền"
            className="h-9 px-4 rounded-sm bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
            onClick={() => {
              confirmInvoiceProof(invoice.id);
              showToast(`Đã xác nhận thu thành công ${invoice.id}.`);
              onClose();
            }}
          >
            Duyệt thanh toán
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function CashModal({
  invoice,
  onClose,
  showToast,
}: {
  invoice: Invoice;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [managerName, setManagerName] = useState("Lê Thị Quản Lý");

  const handleConfirm = () => {
    confirmCashPayment(invoice.id, managerName);
    showToast(`Đã xác nhận thu tiền mặt hóa đơn ${invoice.id}.`);
    onClose();
  };

  return (
    <Modal title={`Xác nhận thu tiền mặt - ${invoice.id}`} onClose={onClose}>
      <div className="p-5 text-xs space-y-3">
        <p className="text-slate-700">
          Người nộp: <strong>{invoice.tenant}</strong> (Phòng {invoice.room})
        </p>
        <p className="text-slate-700">
          Số tiền thu: <span className="font-mono font-bold text-brand-700 text-sm">{money(invoice.amount)}</span>
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Người nhận tiền mặt *
          <input
            type="text"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            value={managerName}
            onChange={(e) => setManagerName(e.target.value)}
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button label="Xác nhận" className="h-9 px-4 rounded-sm bg-emerald-600 text-white font-semibold hover:bg-emerald-700" onClick={handleConfirm}>
            Xác nhận đã thu tiền
          </Button>
        </div>
      </div>
    </Modal>
  );
}
