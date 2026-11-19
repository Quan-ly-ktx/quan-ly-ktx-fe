import { Icon } from "../common/Icons";
import type { Notice } from "../../types";

export function NoticeSheet({
  notices,
  unreadCount,
  onClose,
}: {
  notices: Notice[];
  unreadCount: number;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white p-4 flex flex-col min-h-screen">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-xs font-bold text-slate-900">
            Thông báo điều phối ({unreadCount})
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-3 grid gap-2.5 text-xs">
          {notices.map((n) => (
            <div key={n.id} className="rounded-sm border border-slate-200 p-3 bg-slate-50">
              <p className="font-bold text-slate-900">{n.title}</p>
              <p className="text-2xs text-slate-600 mt-1">{n.body}</p>
              <span className="text-[10px] text-slate-400 mt-2 block">{n.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
