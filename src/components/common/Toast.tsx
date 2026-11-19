import { useEffect } from "react";
import { Icon } from "./Icons";

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-sm border border-brand-700 bg-brand-600 px-4 py-2.5 text-xs font-medium text-white shadow-xl animate-fade-in"
    >
      <Icon name="check" className="size-4 text-emerald-300" />
      <span>{message}</span>
      <button
        type="button"
        aria-label="Đóng thông báo"
        onClick={onClose}
        className="ml-2 text-white/70 hover:text-white"
      >
        <Icon name="close" className="size-3" />
      </button>
    </div>
  );
}

export default Toast;
