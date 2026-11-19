import { Modal } from "../common/Modal";
import { QrCode } from "../common/QrCode";
import { Button } from "../common/UIElements";
import { money } from "../../services/mockData";
import type { Invoice } from "../../types";

export function PaymentQrModal({
  invoice,
  onClose,
  onUploadProof,
}: {
  invoice: Invoice;
  onClose: () => void;
  onUploadProof: () => void;
}) {
  return (
    <Modal title={`Thanh toán VietQR - ${invoice.id}`} onClose={onClose}>
      <div className="p-6 text-xs flex flex-col items-center text-center space-y-4">
        <QrCode seed={`VIETQR-${invoice.id}-${invoice.amount}`} />

        <div className="space-y-1">
          <p className="font-bold text-sm text-slate-900">CONG TY CO PHAN KTX HUB</p>
          <p className="font-mono text-xs text-slate-600">Số TK: 0987654321 · MB Bank</p>
          <p className="font-mono font-bold text-base text-brand-700 pt-1">{money(invoice.amount)}</p>
          <p className="text-2xs text-slate-400">
            Nội dung CK: <strong className="font-mono text-slate-800">{invoice.id}</strong>
          </p>
        </div>

        <div className="w-full pt-3 border-t border-slate-100 flex justify-between gap-2">
          <Button
            label="Đóng"
            className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 cursor-pointer"
            onClick={onClose}
          >
            Đóng
          </Button>
          <Button
            label="Đã chuyển, tải ảnh biên lai"
            className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700 cursor-pointer"
            onClick={onUploadProof}
          >
            Đã chuyển khoản xong
          </Button>
        </div>
      </div>
    </Modal>
  );
}
