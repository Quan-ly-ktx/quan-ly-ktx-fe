import { useState, useRef } from 'react';
import {
  Clock,
  Copy,
  Check,
  Send,
  Calendar,
  Camera,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';

export default function InvoicesTab() {
  const [copiedStk, setCopiedStk] = useState(false);
  const [copiedMemo, setCopiedMemo] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [submittedProof, setSubmittedProof] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const STK = '0987654321';
  const MEMO = 'KTXHUB HD-2611-0187 P.302 G02';

  const copyToClipboard = (text: string, type: 'stk' | 'memo') => {
    navigator.clipboard.writeText(text);
    if (type === 'stk') {
      setCopiedStk(true);
      setTimeout(() => setCopiedStk(false), 2000);
    } else {
      setCopiedMemo(true);
      setTimeout(() => setCopiedMemo(false), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFile(file);
      setProofPreview(URL.createObjectURL(file));
      setSubmittedProof(false);
    }
  };

  const handleSubmitProof = () => {
    if (!proofFile) return;
    setSubmittedProof(true);
  };

  // SVG QR Code representation matching VietQR
  const qrSvgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    `00020101021238540010A00000072701240006970422011009876543210208QRIBFTTA5303704540715000005802VN62320828KTXHUB HD-2611-0187 P.302 G026304`
  )}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
          Hóa đơn của tôi
        </h1>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Bảng kê minh bạch, VietQR và minh chứng để Quản lý đối soát.
        </p>
      </div>

      {/* Top 3 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-400">Cần thanh toán</span>
          <div className="mt-2 text-2xl font-bold text-red-600">1.500.000 đ</div>
          <div className="mt-1 text-[11px] text-slate-400 font-medium">
            1 hóa đơn cần xử lý · 0 chờ xác nhận
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-400">Đã thanh toán</span>
          <div className="mt-2 text-2xl font-bold text-emerald-600">3.000.000 đ</div>
          <div className="mt-1 text-[11px] text-slate-400 font-medium">
            2 hóa đơn
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-400">Hạn gần nhất</span>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900">05/11/2026</div>
          <div className="mt-1 text-[11px] text-slate-400 font-medium">
            Vui lòng thanh toán đúng hạn
          </div>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Current Invoice */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-400">HD-2611-0187</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                <Clock className="size-3" />
                Chưa thanh toán
              </span>
            </div>

            <h2 className="mt-2 font-heading text-lg font-bold text-slate-900">
              Tiền phòng tháng 11/2026
            </h2>

            <div className="mt-6 space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Tiền thuê phòng định kỳ</span>
                <span className="font-semibold text-slate-900">1.500.000 đ</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Tiền điện</span>
                <span className="text-slate-400">Đã được gộp vào tiền thuê</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Tiền nước</span>
                <span className="text-slate-400">Đã được gộp vào tiền thuê</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Wifi, rác thải, vệ sinh hành lang</span>
                <span className="font-semibold text-emerald-600">Miễn phí</span>
              </div>
            </div>

            <div className="my-5 border-t border-slate-100" />

            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-bold text-slate-900">
                Tổng cần thanh toán
              </span>
              <span className="font-heading text-xl font-extrabold text-brand-600">
                1.500.000 đ
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Calendar className="size-3.5 text-slate-400" />
              <span>Hạn thanh toán: <strong className="text-slate-800">05/11/2026</strong></span>
            </div>
          </div>

          {/* Copyable Bank Details */}
          <div className="mt-6 space-y-2 rounded-xl bg-slate-50/80 p-3.5 border border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs">
                <span className="text-slate-500">MB Bank · CONG TY KTX HUB </span>
                <span className="font-mono font-bold text-slate-800">{STK}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(STK, 'stk')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors w-fit"
              >
                {copiedStk ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                <span>{copiedStk ? 'Đã chép' : 'Sao chép STK'}</span>
              </button>
            </div>

            <div className="border-t border-slate-200/50 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs">
                <span className="text-slate-500">Nội dung thanh toán: </span>
                <span className="font-mono font-bold text-slate-800">{MEMO}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(MEMO, 'memo')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors w-fit"
              >
                {copiedMemo ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                <span>{copiedMemo ? 'Đã chép' : 'Sao chép nội dung'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: QR & Upload */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-5 flex flex-col items-center text-center">
          {/* VietQR Header */}
          <div className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-brand-600 uppercase">
            <span className="grid size-4 place-items-center rounded-sm bg-brand-600 text-white text-[9px]">QR</span>
            VIETQR
          </div>

          {/* QR Code */}
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 p-2.5 bg-white shadow-2xs">
            <img
              src={qrSvgUrl}
              alt="VietQR Mã Thanh Toán"
              className="size-40 object-contain"
            />
          </div>

          <div className="mt-2 text-xs font-semibold text-slate-700">
            MB Bank · 0987654321
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            Nội dung: {MEMO}
          </div>

          <div className="mt-5 w-full border-t border-slate-100 pt-4 text-left">
            <h3 className="font-heading text-xs font-bold text-slate-900">
              Gửi minh chứng thanh toán
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Tải ảnh biên lai sau khi giao dịch thành công để Quản lý đối soát.
            </p>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf"
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/20 p-4 text-center cursor-pointer hover:border-brand-500 hover:bg-blue-50/40 transition-colors"
            >
              {proofPreview ? (
                <div className="flex flex-col items-center gap-1">
                  <CheckCircle2 className="size-5 text-emerald-500" />
                  <span className="text-xs font-semibold text-slate-800">
                    {proofFile?.name}
                  </span>
                  <span className="text-[10px] text-brand-600">Bấm để thay đổi</span>
                </div>
              ) : (
                <>
                  <Camera className="size-5 text-brand-600 mb-1" />
                  <div className="text-xs font-semibold text-brand-600">
                    Chọn ảnh hoặc chụp biên lai
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    JPG, PNG, PDF · tối đa 5MB
                  </div>
                </>
              )}
            </div>

            {submittedProof ? (
              <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 p-2.5 text-xs font-bold text-emerald-700">
                <FileCheck2 className="size-4" />
                <span>Đã gửi minh chứng! Quản lý sẽ đối soát.</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSubmitProof}
                disabled={!proofFile}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-3.5" />
                <span>Gửi minh chứng cho Quản lý</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Card: Lịch sử thanh toán */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="font-heading text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          Lịch sử thanh toán
        </h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-2.5">HÓA ĐƠN</th>
                <th className="pb-2.5">NGÀY THANH TOÁN</th>
                <th className="pb-2.5">SỐ TIỀN</th>
                <th className="pb-2.5 text-right">TRẠNG THÁI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3 font-semibold text-slate-800">
                  <div className="font-mono text-slate-500 font-normal">HD-2610-0187</div>
                  <div>Tiền phòng tháng 10/2026</div>
                </td>
                <td className="py-3 text-slate-600">03/10/2026</td>
                <td className="py-3 font-semibold text-slate-900">1.500.000 đ</td>
                <td className="py-3 text-right">
                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    Đã thanh toán
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 font-semibold text-slate-800">
                  <div className="font-mono text-slate-500 font-normal">HD-2609-0187</div>
                  <div>Tiền phòng tháng 09/2026</div>
                </td>
                <td className="py-3 text-slate-600">03/09/2026</td>
                <td className="py-3 font-semibold text-slate-900">1.500.000 đ</td>
                <td className="py-3 text-right">
                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    Đã thanh toán
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
