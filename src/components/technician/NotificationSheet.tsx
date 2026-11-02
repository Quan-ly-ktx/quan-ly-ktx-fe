import { X, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

export interface TechnicianNotification {
  id: string;
  type: 'urgent' | 'priority_change' | 'due_soon' | 'confirmed';
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  ticketCode?: string;
}

interface NotificationSheetProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: TechnicianNotification[];
  onMarkAllAsRead: () => void;
  onSelectNotification: (notification: TechnicianNotification) => void;
}

export default function NotificationSheet({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onSelectNotification,
}: NotificationSheetProps) {
  if (!isOpen) return null;

  const renderIcon = (type: TechnicianNotification['type']) => {
    switch (type) {
      case 'urgent':
        return (
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="size-4.5" />
          </div>
        );
      case 'priority_change':
        return (
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-600">
            <Clock className="size-4.5" />
          </div>
        );
      case 'due_soon':
        return (
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-50 text-brand-600">
            <Clock className="size-4.5" />
          </div>
        );
      case 'confirmed':
        return (
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-4.5" />
          </div>
        );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Modal Container */}
      <div className="relative w-full md:max-w-md bg-white rounded-t-3xl md:rounded-3xl shadow-2xl border border-slate-100 z-10 max-h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-250">
        {/* Drag handle for mobile */}
        <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 md:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2 border-b border-slate-100">
          <h2 className="font-heading text-lg font-bold text-slate-900">
            Thông báo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Subheader: Đánh dấu tất cả đã đọc */}
        <div className="px-5 py-2.5 border-b border-slate-100/70">
          <button
            type="button"
            onClick={onMarkAllAsRead}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
          >
            Đánh dấu tất cả đã đọc
          </button>
        </div>

        {/* Notifications List */}
        <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
          {notifications.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onSelectNotification(item);
                onClose();
              }}
              className={`flex items-start gap-3 p-4 cursor-pointer transition-colors hover:bg-slate-50/80 ${
                !item.isRead ? 'bg-blue-50/20' : ''
              }`}
            >
              {renderIcon(item.type)}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900 leading-tight truncate">
                    {item.title}
                  </h3>
                  {!item.isRead && (
                    <span className="size-2 rounded-full bg-brand-600 shrink-0" />
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-600 leading-relaxed font-normal">
                  {item.description}
                </p>

                <div className="mt-1 text-[11px] text-slate-400 font-medium">
                  {item.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
