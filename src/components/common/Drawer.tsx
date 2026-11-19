import { useEffect, type ReactNode } from "react";
import { Icon } from "./Icons";

export function Drawer({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
      <aside className="absolute right-0 top-0 z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
          <div>
            <p className="font-mono text-xs text-slate-400">{subtitle}</p>
            <h2 className="font-heading text-lg font-bold text-slate-900">{title}</h2>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            className="grid size-8 place-items-center rounded-sm text-slate-400 hover:bg-slate-100"
            onClick={onClose}
          >
            <Icon name="close" className="size-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}

export default Drawer;
