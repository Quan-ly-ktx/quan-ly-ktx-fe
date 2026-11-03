import { useState } from 'react';
import Modal from '../../common/Modal';
import { Check } from 'lucide-react';

interface ExtendContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { extensionYears: number }) => void;
}

export default function ExtendContractModal({
  isOpen,
  onClose,
  onSubmit,
}: ExtendContractModalProps) {
  const [selected, setSelected] = useState<number>(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ extensionYears: selected });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gia hạn cư trú"
      description="Hợp đồng hiện tại có hiệu lực đến 01/09/2027. Hợp đồng gia hạn theo từng năm:"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-6 pt-5">
        <div className="space-y-3">
          <label
            onClick={() => setSelected(1)}
            className={`flex items-center gap-3 p-4 rounded-xl border text-sm cursor-pointer transition-all ${
              selected === 1
                ? 'border-brand-600 bg-blue-50/40 text-slate-900 ring-1 ring-brand-600'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div
              className={`grid size-5 place-items-center rounded-full text-white ${
                selected === 1 ? 'bg-brand-600' : 'border border-slate-300'
              }`}
            >
              {selected === 1 && <Check className="size-3.5 stroke-[3]" />}
            </div>
            <span className="font-medium text-slate-900">
              Gia hạn thêm 1 năm (01/09/2027 – 01/09/2028)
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
            Gửi yêu cầu gia hạn
          </button>
        </div>
      </form>
    </Modal>
  );
}
