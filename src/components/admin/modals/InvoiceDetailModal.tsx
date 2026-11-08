import { QrCode, Copy, CheckCircle2, Landmark, Download } from 'lucide-react';
import Modal from '../../common/Modal';
import type { Invoice } from '../types';
import { formatMoney } from '../../../utils/format';
import { buildVietQrUrl, VIETQR_ACCOUNT, VIETQR_ACCOUNT_NAME } from '../../../utils/vietqr';

interface InvoiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onMarkPaid: (invoice: Invoice) => void;
}

export default function InvoiceDetailModal({ isOpen, onClose, invoice, onMarkPaid }: InvoiceDetailModalProps) {
  const qrUrl = invoice ? buildVietQrUrl(invoice) : '';

  if (!invoice) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title={`Hóa đơn ${invoice.id}`}
      description={`Tiền phòng & tiện ích - Tháng ${invoice.month}`}
    >
      <div className="grid max-h-[70vh] overflow-y-auto md:grid-cols-2">
        {/* Left: itemized bill */}
        <div className="space-y-3 border-b border-slate-100 p-5 md:border-b-0 md:border-r">
          <div className="rounded-xl bg-slate-50 p-3 text-xs">
            <div className="font-bold text-slate-800">{invoice.studentName} · {invoice.mssv}</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-500">{invoice.roomBed}</div>
            <div className="mt-0.5 text-slate-400">Hạn nộp: {invoice.dueDate}</div>
          </div>

          <div className="space-y-2">
            {invoice.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">{item.label}</span>
                <span className="font-semibold text-slate-800">{formatMoney(item.amount)}</span>
              </div>
            ))}
            <div className="border-t border-dashed border-slate-200 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">TỔNG CỘNG</span>
                <span className="font-heading text-base font-extrabold text-brand-600">
                  {formatMoney(invoice.total)}
                </span>
              </div>
            </div>
          </div>

          {invoice.status === 'paid' && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="size-4" />
              Đã thanh toán lúc {invoice.paidAt}
            </div>
          )}
        </div>

        {/* Right: VietQR payment */}
        <div className="space-y-3 p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Thông tin thanh toán chuyển khoản
          </div>
          <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <img
              src={qrUrl}
              alt={`Mã VietQR thanh toán hóa đơn ${invoice.id}`}
              className="size-40 rounded-lg border border-slate-100"
              loading="lazy"
            />
            <div className="text-center text-[11px] font-medium text-slate-500">
              Mã VietQR động (Napas247) - đã nạp sẵn số tiền và nội dung
            </div>
          </div>
          <dl className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 font-medium text-slate-500"><Landmark className="size-3.5" /> Ngân hàng</dt>
              <dd className="font-bold text-slate-800">MB Bank (970422)</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-500">Số TK</dt>
              <dd className="font-mono font-bold text-slate-800">{VIETQR_ACCOUNT}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-500">Chủ TK</dt>
              <dd className="text-right font-bold text-slate-800">{VIETQR_ACCOUNT_NAME}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-500">Số tiền</dt>
              <dd className="font-bold text-brand-600">{formatMoney(invoice.total)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-500">Nội dung</dt>
              <dd className="flex items-center gap-1 font-mono font-bold text-slate-800">
                {invoice.paymentMemo}
                <button type="button" aria-label="Sao chép nội dung chuyển khoản" className="text-slate-400 hover:text-brand-600">
                  <Copy className="size-3" />
                </button>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 p-4">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
        >
          <Download className="size-3.5" />
          Tải ảnh QR
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
        >
          Đóng
        </button>
        {invoice.status !== 'paid' && (
          <button
            type="button"
            onClick={() => {
              onMarkPaid(invoice);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
          >
            <QrCode className="size-3.5" />
            Gạch nợ thủ công (đã nhận tiền mặt)
          </button>
        )}
      </div>
    </Modal>
  );
}
