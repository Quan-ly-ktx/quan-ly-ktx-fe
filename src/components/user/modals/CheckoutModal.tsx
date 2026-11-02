import { useState } from 'react';
import Modal from '../../common/Modal';
import { Check } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dateOption: string) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  onSubmit,
}: CheckoutModalProps) {
  const [selectedOption, setSelectedOption] = useState<string>('end_contract');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(selectedOption);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đăng ký trả phòng"
      description="Chọn ngày bàn giao giường. Tiền cọc 1.500.000 đ được hoàn sau khi kiểm tra vật dụng:"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-6 pt-5">
        <div className="space-y-3">
          <label
            onClick={() => setSelectedOption('end_contract')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-sm cursor-pointer transition-all ${
              selectedOption === 'end_contract'
                ? 'border-brand-600 bg-blue-50/40 text-slate-900 ring-1 ring-brand-600'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div
              className={`grid size-5 place-items-center rounded-full text-white ${
                selectedOption === 'end_contract' ? 'bg-brand-600' : 'border border-slate-300'
              }`}
            >
              {selectedOption === 'end_contract' && <Check className="size-3.5 stroke-[3]" />}
            </div>
            <span className="font-medium text-slate-900">
              01/09/2027 · Hết hạn hợp đồng
            </span>
          </label>

          <label
            onClick={() => setSelectedOption('early_checkout')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-sm cursor-pointer transition-all ${
              selectedOption === 'early_checkout'
                ? 'border-brand-600 bg-blue-50/40 text-slate-900 ring-1 ring-brand-600'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div
              className={`grid size-5 place-items-center rounded-full text-white ${
                selectedOption === 'early_checkout' ? 'bg-brand-600' : 'border border-slate-300'
              }`}
            >
              {selectedOption === 'early_checkout' && <Check className="size-3.5 stroke-[3]" />}
            </div>
            <span className="font-medium text-slate-900">
              15/11/2026 · Trả sớm (có thể mất cọc theo điều khoản)
            </span>
          </label>
        </div>

        <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-brand hover:bg-brand-700 transition-colors"
          >
            Xác nhận trả phòng
          </button>
        </div>
      </form>
    </Modal>
  );
}
