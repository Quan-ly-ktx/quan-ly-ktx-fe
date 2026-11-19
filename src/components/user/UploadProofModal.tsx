import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/UIElements";
import { money, submitInvoiceProof } from "../../services/mockData";
import type { Invoice } from "../../types";

export function UploadProofModal({
  invoice,
  onClose,
  showToast,
}: {
  invoice: Invoice;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [proofUrl, setProofUrl] = useState(
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitInvoiceProof(invoice.id, proofUrl);
    showToast(`Đã tải lên biên lai thanh toán cho ${invoice.id}. Ban quản lý sẽ đối soát.`);
    onClose();
  };

  return (
    <Modal title="Tải lên ảnh chụp biên lai chuyển khoản" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <p className="text-slate-600">
          Hóa đơn: <strong>{invoice.id}</strong> · Số tiền:{" "}
          <strong className="font-mono text-brand-700">{money(invoice.amount)}</strong>
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Đường dẫn ảnh chụp biên lai ngân hàng *
          <input
            type="text"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            required
          />
        </label>

        {proofUrl && (
          <div className="rounded-sm border border-slate-200 p-2 bg-slate-50 flex justify-center">
            <img src={proofUrl} alt="Preview" className="max-h-48 object-contain rounded-xs" />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            label="Hủy"
            className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 cursor-pointer"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            label="Gửi minh chứng"
            className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700 cursor-pointer"
          >
            Xác nhận gửi biên lai
          </Button>
        </div>
      </form>
    </Modal>
  );
}
