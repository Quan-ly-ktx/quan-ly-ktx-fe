import { useLocation, useNavigate } from "react-router-dom";
import { Icon, type IconName } from "../common/Icons";
import { ROUTES } from "../../utils/routes";

const navGroups = [
  {
    label: "TỔNG QUAN",
    items: [
      { label: "Bảng điều khiển", icon: "dashboard" as IconName, path: ROUTES.ADMIN_PAGES.DASHBOARD },
      { label: "Phòng & giường", icon: "grid" as IconName, path: ROUTES.ADMIN_PAGES.ROOMS },
    ],
  },
  {
    label: "VẬN HÀNH",
    items: [
      { label: "Người thuê", icon: "tenants" as IconName, path: ROUTES.ADMIN_PAGES.TENANTS },
      { label: "Phương tiện", icon: "clipboard" as IconName, path: ROUTES.ADMIN_PAGES.VEHICLES },
      { label: "Hợp đồng", icon: "contract" as IconName, path: ROUTES.ADMIN_PAGES.CONTRACTS },
      { label: "Hóa đơn", icon: "invoice" as IconName, path: ROUTES.ADMIN_PAGES.INVOICES },
      { label: "Tài chính", icon: "wallet" as IconName, path: ROUTES.ADMIN_PAGES.FINANCE },
      { label: "Sự cố kỹ thuật", icon: "tools" as IconName, path: ROUTES.ADMIN_PAGES.TICKETS },
      { label: "Vi phạm nội quy", icon: "clipboard" as IconName, path: ROUTES.ADMIN_PAGES.VIOLATIONS },
    ],
  },
  {
    label: "HỆ THỐNG",
    items: [{ label: "Kỹ thuật viên", icon: "settings" as IconName, path: ROUTES.ADMIN_PAGES.TECHNICIANS }],
  },
];

export function AdminSidebar({
  activeNav,
  onNavigate,
  open,
  onClose,
  pendingInvoicesCount = 0,
  openTicketsCount = 0,
}: {
  activeNav?: string;
  onNavigate?: (label: string) => void;
  open: boolean;
  onClose: () => void;
  pendingInvoicesCount?: number;
  openTicketsCount?: number;
}) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-14 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-xs bg-brand-500 text-white font-bold text-xs shadow-xs">
              <Icon name="building" className="size-4" />
            </span>
            <div>
              <span className="font-heading text-sm font-bold text-slate-900 block leading-tight">
                KTX Hub
              </span>
              <span className="text-2xs text-slate-400">Trang quản trị KTX</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 lg:hidden cursor-pointer"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 py-1 text-2xs font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <div className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const active = activeNav
                    ? activeNav === item.label
                    : location.pathname.startsWith(item.path);

                  const badge =
                    item.path === ROUTES.ADMIN_PAGES.TICKETS
                      ? openTicketsCount || null
                      : item.path === ROUTES.ADMIN_PAGES.INVOICES
                      ? pendingInvoicesCount || null
                      : null;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        navigate(item.path);
                        if (onNavigate) onNavigate(item.label);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2 rounded-xs font-semibold text-xs cursor-pointer transition-colors ${
                        active
                          ? "bg-brand-50 text-brand-700"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          name={item.icon}
                          className={`size-3.5 ${active ? "text-brand-600" : "text-slate-400"}`}
                        />
                        <span>{item.label}</span>
                      </div>
                      {badge ? (
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-2xs font-bold ${
                            active ? "bg-brand-100 text-brand-700" : "bg-red-500 text-white"
                          }`}
                        >
                          {badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
