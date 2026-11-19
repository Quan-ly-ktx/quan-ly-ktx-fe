import React, { useEffect } from "react";
import { Icon } from "./Icons";

export interface ModalProps {
  title: string;
  description?: string;
  isOpen?: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  wide?: boolean;
}

export function Modal({
  title,
  description,
  isOpen = true,
  onClose,
  children,
  maxWidthClass,
  wide = false,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const width = maxWidthClass ? maxWidthClass : wide ? "max-w-4xl" : "max-w-xl";

  return (
    <div aria-modal="true" className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
      <div className={`relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-sm border border-slate-200 bg-white shadow-xl ${width}`}>
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-5 py-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-slate-900">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            aria-label="Đóng"
            className="grid size-8 shrink-0 place-items-center rounded-sm text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            onClick={onClose}
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Modal;
