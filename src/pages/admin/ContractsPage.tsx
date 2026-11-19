import React, { useState, useEffect } from "react";
import { Modal } from "../../components/common/Modal";
import { Button, PageHeader, Badge } from "../../components/common/UIElements";
import {
  mockStore,
  money,
  renewContract,
  checkoutContract,
} from "../../services/mockData";
import type { ContractRecord } from "../../types";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function ContractsPage({
  showToast = () => {},
}: {
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [renewTarget, setRenewTarget] = useState<ContractRecord | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<ContractRecord | null>(null);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const contracts = snapshot.contracts;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Pháp lý lưu trú"
        title="Quản lý Hợp đồng & Thanh lý"
        description="Theo dõi thời hạn hợp đồng, phụ lục gia hạn (khóa giá) và quy trình checkout bàn giao giường, thu hồi thẻ xe"
      />

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Mã HĐ</th>
              <th className={th}>Người thuê</th>
              <th className={th}>Vị trí</th>
              <th className={th}>Giá thuê / Cọc</th>
              <th className={th}>Hiệu lực</th>
              <th className={th}>Trạng thái</th>
              <th className={th}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className={`${td} font-mono font-bold text-slate-900`}>{c.id}</td>
                <td className={td}>
                  <p className="font-semibold text-slate-900">{c.tenantName}</p>
                  <p className="font-mono text-2xs text-slate-400">{c.tenantId}</p>
                </td>
                <td className={td}>Phòng {c.room} · {c.bed}</td>
                <td className={td}>
                  <p className="font-mono font-bold text-slate-900">{money(c.rent)}/th</p>
                  <p className="font-mono text-2xs text-slate-400">Cọc: {money(c.deposit)}</p>
                </td>
                <td className={`${td} font-mono text-2xs text-slate-600`}>
                  {c.startDate} → {c.endDate}
                </td>
                <td className={td}>
                  <Badge
                    tone={
                      c.status === "Còn hiệu lực"
                        ? "success"
                        : c.status === "Sắp hết hạn"
                        ? "warning"
                        : "slate"
                    }
                  >
                    {c.status}
                  </Badge>
                </td>
                <td className={td}>
                  {c.status !== "Đã thanh lý" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRenewTarget(c)}
                        className="text-2xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                      >
                        Gia hạn
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutTarget(c)}
                        className="text-2xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Trả phòng
                      </button>
                    </div>
                  ) : (
                    <span className="text-2xs text-slate-400">Đã chốt</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {renewTarget && (
        <RenewModal
          contract={renewTarget}
          onClose={() => setRenewTarget(null)}
          showToast={showToast}
        />
      )}

      {checkoutTarget && (
        <CheckoutModal
          contract={checkoutTarget}
          onClose={() => setCheckoutTarget(null)}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function RenewModal({
  contract,
  onClose,
  showToast,
}: {
  contract: ContractRecord;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [newEndDate, setNewEndDate] = useState("2026-12-31");
  const [note, setNote] = useState("Ký phụ lục gia hạn thêm 6 tháng (khóa giá thuê cũ)");

  const handleRenew = (e: React.FormEvent) => {
    e.preventDefault();
    renewContract(contract.id, newEndDate, note);
    showToast(`Đã gia hạn hợp đồng ${contract.id} đến ${newEndDate}`);
    onClose();
  };

  return (
    <Modal title={`Gia hạn Hợp đồng ${contract.id}`} onClose={onClose}>
      <form onSubmit={handleRenew} className="p-5 text-xs grid gap-3">
        <p className="text-slate-600">
          Người thuê: <strong>{contract.tenantName}</strong> · Phòng {contract.room} ({contract.bed})
        </p>
        <p className="text-slate-600">
          Giá thuê hiện tại: <span className="font-mono font-bold text-slate-900">{money(contract.rent)}/tháng</span> (áp dụng chính sách khóa giá)
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Ngày kết thúc mới *
          <input
            type="date"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono"
            value={newEndDate}
            onChange={(e) => setNewEndDate(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Ghi chú phụ lục hợp đồng
          <input
            type="text"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Xác nhận" className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Xác nhận gia hạn
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CheckoutModal({
  contract,
  onClose,
  showToast,
}: {
  contract: ContractRecord;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [bedStatus, setBedStatus] = useState<"Trống sẵn sàng" | "Đang bảo dưỡng">("Trống sẵn sàng");

  const handleCheckout = () => {
    checkoutContract(contract.id, bedStatus);
    showToast(`Đã thanh lý hợp đồng ${contract.id}, thu hồi thẻ xe và cập nhật trạng thái giường.`);
    onClose();
  };

  return (
    <Modal title="Thanh lý hợp đồng & Bàn giao giường" onClose={onClose}>
      <div className="p-5 text-xs space-y-3">
        <div className="rounded-sm border border-amber-200 bg-amber-50 p-3 text-amber-800 space-y-1">
          <p className="font-bold">Quy trình nghiệm thu bàn giao:</p>
          <p>1. Tự động thu hồi và hủy hiệu lực thẻ xe vật lý liên kết.</p>
          <p>2. Chốt công nợ hóa đơn trước khi hoàn trả tiền cọc: <span className="font-mono font-bold">{money(contract.deposit)}</span>.</p>
        </div>

        <p className="text-slate-700">
          Người thuê: <strong>{contract.tenantName}</strong> · Phòng {contract.room} ({contract.bed})
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Trạng thái giường sau khi trả:
          <select
            value={bedStatus}
            onChange={(e) => setBedStatus(e.target.value as "Trống sẵn sàng" | "Đang bảo dưỡng")}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
          >
            <option value="Trống sẵn sàng">Trống sẵn sàng (Nhận khách mới ngay)</option>
            <option value="Đang bảo dưỡng">Cần bảo dưỡng / Vệ sinh sâu</option>
          </select>
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button label="Xác nhận checkout" className="h-9 px-4 rounded-sm bg-red-600 text-white font-semibold hover:bg-red-700" onClick={handleCheckout}>
            Xác nhận trả phòng
          </Button>
        </div>
      </div>
    </Modal>
  );
}
