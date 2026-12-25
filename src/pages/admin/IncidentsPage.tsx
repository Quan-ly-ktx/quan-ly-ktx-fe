import { useState } from "react";
import {
  Button,
  Drawer,
  Icon,
  Modal,
  PageHeader,
  PriorityTag,
} from "../../components/common/index.ts";
import { money } from "../../utils/formatters.ts";
import type { Priority, Ticket } from "../../types/index.ts";
import { card, th, rowCls, inputCls, Badge, type Toast } from "./common.tsx";
import { useTechnicians } from "../../services/api/userService.ts";
import { useAdminTicket } from "../../services/api/incidentService.ts";
import {
  useAdminViolation,
  useAdminViolations,
  useCreateViolation,
  useDeleteViolation,
  useUpdateViolation,
} from "../../services/api/violationService.ts";
import { toUiTicket } from "../../utils/incidentMapper.ts";
import {
  toAdminViolationView,
  toCreateViolationRequest,
  toUpdateViolationRequest,
  type AdminViolationView,
} from "../../utils/violationMapper.ts";
import type { TenantRecord } from "../../types/tenant.ts";
import { env } from "../../config/env.ts";

type IncidentViolation = AdminViolationView;

const violationTypes = ["Về muộn", "Gây ồn", "Vệ sinh", "Khách ngoài", "Hút thuốc / cháy nổ", "Khác"];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isDisplayableImageUrl = (src?: string): boolean =>
  Boolean(src && /^(https?:\/\/|data:|blob:|\/)/i.test(src.trim()));

const lvlTone = (l: IncidentViolation["level"]) =>
  l === "Phạt tiền" ? "danger" : l === "Cảnh cáo" ? "warning" : "slate";

// Mock incident store (only used when USE_MOCK=true)
const getViolations = () => [] as IncidentViolation[];
const recordViolation = (_tenant: TenantRecord, _data: Partial<IncidentViolation>) => {};
const parseDeadlineToDateInput = (d?: string, fallback?: string): string => {
  if (!d) return fallback ?? "";
  const parts = d.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (parts) {
    const [, day, month, year] = parts;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  return fallback ?? "";
};

const formatDateInputToDisplay = (d: string): string => {
  if (!d) return "";
  const [year, month, day] = d.split("-");
  if (year && month && day) {
    return `${day}/${month}/${year}`;
  }
  return d;
};


export function IncidentsPage({
  tickets,
  onAssign,
  showToast,
  tenants,
  managerStaffId = "",
}: Toast & {
  tickets: Ticket[];
  onAssign: (id: string, tech?: string, priority?: Priority, deadline?: string) => Promise<void>;
  tenants: TenantRecord[];
  managerStaffId?: string;
}) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [dispatchTechDraft, setDispatchTechDraft] = useState<string | null>(null);
  const [dispatchDeadlineDraft, setDispatchDeadlineDraft] = useState<string | null>(null);
  const [assignPending, setAssignPending] = useState(false);
  const [todayDateInput] = useState(() => new Date().toISOString().split("T")[0]);
  const { data: technicians = [] } = useTechnicians({ active: true });
  const activeTechnicians = technicians.filter((t) => t.active);
  const { data: ticketDetail, isFetching: ticketDetailLoading } = useAdminTicket(
    ticket?.id,
    { enabled: !env.USE_MOCK && Boolean(ticket?.id) },
  );
  const activeTicket =
    ticket && ticketDetail && !env.USE_MOCK ? toUiTicket(ticketDetail) : ticket;
  const dispatchTech = dispatchTechDraft ?? activeTicket?.assigneeStaffId ?? "";
  const dispatchDeadline =
    dispatchDeadlineDraft ?? parseDeadlineToDateInput(activeTicket?.deadline, todayDateInput);

  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; title: string } | null>(null);
  const [viol, setViol] = useState<IncidentViolation | null>(null);
  const [editingViol, setEditingViol] = useState(false);
  const [confirmDeleteViol, setConfirmDeleteViol] = useState(false);
  const [editViolForm, setEditViolForm] = useState({
    date: "",
    type: "Về muộn",
    level: "Nhắc nhở",
    fine: "",
    note: "",
  });
  const [tab, setTab] = useState<"repair" | "discipline">("repair");
  const { data: adminViolationsData } = useAdminViolations(undefined, { enabled: !env.USE_MOCK });
  const { data: violDetail, isFetching: violDetailLoading } = useAdminViolation(
    viol?.id,
    { enabled: !env.USE_MOCK && Boolean(viol?.id) },
  );
  const activeViol =
    viol && violDetail && !env.USE_MOCK ? toAdminViolationView(violDetail) : viol;

  const createViolationMutation = useCreateViolation();
  const updateViolationMutation = useUpdateViolation();
  const deleteViolationMutation = useDeleteViolation();
  const [mockViolations, setMockViolations] = useState<IncidentViolation[]>(() => env.USE_MOCK ? getViolations() : []);
  const violations: IncidentViolation[] = env.USE_MOCK
    ? mockViolations
    : (adminViolationsData?.content ?? adminViolationsData?.items ?? []).map(toAdminViolationView);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    tenantId: "",
    date: "",
    type: "Về muộn",
    level: "Nhắc nhở",
    fine: "",
    note: "",
  });

  const stTone = (s: Ticket["status"]) =>
    s === "Hoàn thành"
      ? "success"
      : s === "Đang xử lý"
        ? "brand"
        : s === "Mới giao"
          ? "warning"
          : "slate";

  const submit = async () => {
    const tenant = tenants.find((item) => item.id === form.tenantId && item.status !== "Đã trả phòng");
    if (!tenant || !form.date) {
      showToast("Vui lòng chọn người thuê đang cư trú và ngày xảy ra");
      return;
    }
    if (!form.type.trim() || !form.level.trim()) {
      showToast("Vui lòng chọn loại vi phạm và hình thức xử lý");
      return;
    }
    const isFine = form.level.trim().toLowerCase() === "phạt tiền";
    if (isFine && (!Number.isSafeInteger(Number(form.fine)) || Number(form.fine) <= 0)) {
      showToast("Vui lòng nhập số tiền phạt");
      return;
    }
    if (!env.USE_MOCK && !UUID_RE.test(managerStaffId)) {
      showToast("Không xác định được mã nhân viên lập biên bản. Vui lòng đăng nhập lại.");
      return;
    }
    try {
      if (env.USE_MOCK) {
        recordViolation(tenant, { type: form.type, note: form.note, date: formatDateInputToDisplay(form.date), level: form.level as IncidentViolation["level"], fine: isFine ? Number(form.fine) : undefined });
        setMockViolations(getViolations());
      } else {
        await createViolationMutation.mutateAsync(
          toCreateViolationRequest({
            tenantId: tenant.id,
            issuedByStaffId: managerStaffId,
            occurredOn: form.date,
            type: form.type,
            level: form.level,
            fine: isFine ? Number(form.fine) : undefined,
            note: form.note,
          }),
        );
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Không thể ghi nhận vi phạm.");
      return;
    }
    setOpen(false);
    setForm({
      tenantId: "",
      date: "",
      type: "Về muộn",
      level: "Nhắc nhở",
      fine: "",
      note: "",
    });
    showToast("Đã ghi nhận vi phạm và tạo thông báo cá nhân.");
  };

  const submitEditViolation = async () => {
    if (!activeViol || !editViolForm.date) {
      showToast("Vui lòng chọn ngày xảy ra.");
      return;
    }
    const isFine = editViolForm.level.trim().toLowerCase() === "phạt tiền";
    if (isFine && (!Number.isSafeInteger(Number(editViolForm.fine)) || Number(editViolForm.fine) <= 0)) {
      showToast("Vui lòng nhập số tiền phạt hợp lệ.");
      return;
    }
    try {
      const updated = await updateViolationMutation.mutateAsync({
        id: activeViol.id,
        payload: toUpdateViolationRequest({
          occurredOn: editViolForm.date,
          type: editViolForm.type,
          level: editViolForm.level,
          fine: isFine ? Number(editViolForm.fine) : undefined,
          note: editViolForm.note,
        }),
      });
      setViol(toAdminViolationView(updated));
      setEditingViol(false);
      showToast("Đã cập nhật biên bản vi phạm.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Không thể cập nhật biên bản vi phạm.");
    }
  };

  const handleDeleteViolation = async () => {
    if (!activeViol) return;
    try {
      await deleteViolationMutation.mutateAsync(activeViol.id);
      setViol(null);
      setEditingViol(false);
      setConfirmDeleteViol(false);
      showToast("Đã xóa biên bản vi phạm.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Không thể xóa biên bản vi phạm.");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Sự cố & kỷ luật"
        title="Sự cố & kỷ luật"
        description="Theo dõi phiếu sửa chữa do người thuê báo và hồ sơ vi phạm nội quy."
        actions={
          tab === "discipline" ? (
            <Button
              label="Ghi nhận vi phạm"
              className="h-10 rounded-sm bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 active:translate-y-[1px]"
              onClick={() => setOpen(true)}
            >
              Ghi nhận vi phạm
            </Button>
          ) : undefined
        }
      />
      <div className="mb-6 inline-flex rounded-sm border border-slate-200 bg-white p-1 shadow-xs">
        {(
          [
            [
              "repair",
              "Sự cố sửa chữa",
              tickets.filter((t) => t.status !== "Hoàn thành").length,
            ],
            ["discipline", "Hồ sơ vi phạm", violations.length],
          ] as const
        ).map(([k, l, c]) => (
          <Button
            key={k}
            label={l}
            className={`h-9 rounded-sm px-3.5 text-sm font-semibold ${
              tab === k
                ? "bg-brand-500 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
            onClick={() => setTab(k)}
          >
            {l}{" "}
            <span
              className={`ml-2 rounded-sm px-1.5 font-mono text-xs ${
                tab === k ? "bg-white/20" : "bg-slate-100"
              }`}
            >
              {c}
            </span>
          </Button>
        ))}
      </div>

      {tab === "repair" ? (
        <section className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-175 text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className={th}>Mã phiếu</th>
                <th className={th}>Sự cố</th>
                <th className={th}>Ưu tiên</th>
                <th className={th}>Người báo</th>
                <th className={th}>Kỹ thuật viên</th>
                <th className={th}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    Chưa có phiếu sự cố nào.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr
                    key={t.id}
                    className={`${rowCls} cursor-pointer`}
                    onClick={() => {
                      setTicket(t);
                      setDispatchTechDraft(null);
                      setDispatchDeadlineDraft(null);
                    }}
                  >
                    <td className="px-6 py-4 font-mono text-sm font-medium text-brand-700">
                      {t.ticketCode || t.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {t.title}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {t.room} · {t.createdAt}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <PriorityTag priority={t.priority} />
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {t.reporter}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {t.assignee ?? (
                        <span className="text-warning-600">Chưa phân công</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge tone={stTone(t.status)}>{t.status}</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      ) : (
        <section className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-175 text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className={th}>Mã</th>
                <th className={th}>Người thuê</th>
                <th className={th}>Loại vi phạm</th>
                <th className={th}>Ngày</th>
                <th className={th}>Xử lý</th>
              </tr>
            </thead>
            <tbody>
              {violations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                    Chưa có hồ sơ vi phạm nào.
                  </td>
                </tr>
              ) : (
                violations.map((v) => (
                  <tr
                    key={v.id}
                    className={`${rowCls} cursor-pointer`}
                    onClick={() => {
                      setViol(v);
                      setEditingViol(false);
                      setConfirmDeleteViol(false);
                    }}
                  >
                    <td className="px-6 py-4 font-mono text-sm font-medium text-brand-700">
                      {v.violationCode || v.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {v.tenantName}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {v.tenantCode || v.tenantPhone || ""}
                      </p>
                    </td>
                    <td className="max-w-xs px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {v.type}
                      </p>
                      <p className="text-xs text-slate-500">
                        {v.note || (v.issuedByStaffName ? `Người lập: ${v.issuedByStaffName}` : "")}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{v.date}</td>
                    <td className="px-6 py-4">
                      <Badge tone={lvlTone(v.level)}>
                        {v.level}
                        {v.fine ? ` · ${money(v.fine)}` : ""}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {activeTicket && (
        <Drawer
          title={activeTicket.title}
          subtitle={`${activeTicket.ticketCode || activeTicket.id} · Phòng ${activeTicket.room}${activeTicket.bed ? ` · Giường ${activeTicket.bed}` : ""}`}
          onClose={() => setTicket(null)}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={stTone(activeTicket.status)}>{activeTicket.status}</Badge>
            <PriorityTag priority={activeTicket.priority} />
          </div>
          <p className="mt-4 rounded-sm bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
            {ticketDetailLoading && !activeTicket.description
              ? "Đang tải mô tả chi tiết..."
              : activeTicket.description || "Không có mô tả chi tiết."}
          </p>
          <dl className="mt-4 divide-y divide-slate-100 rounded-sm border border-slate-200 text-xs">
            {[
              ["Người báo", `${activeTicket.reporter}${activeTicket.phone ? ` · ${activeTicket.phone}` : ""}`],
              ["Vị trí", `Phòng ${activeTicket.room}${activeTicket.bed ? ` · Giường ${activeTicket.bed}` : ""}`],
              ["Hạng mục", activeTicket.category],
              ["Thời gian báo", activeTicket.createdAt],
              ["Hạn xử lý", activeTicket.deadline || "Chưa đặt hạn"],
              ["Kỹ thuật viên", activeTicket.assignee ?? "Chưa phân công"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-3 py-2.5">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-medium text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>

          {/* Scene Photo */}
          <div className="mt-4 rounded-sm border border-slate-200 bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Ảnh hiện trường sự cố</h4>
              {isDisplayableImageUrl(activeTicket.scenePhoto) && (
                <span className="text-[11px] text-brand-600 font-medium">Bấm ảnh để phóng to</span>
              )}
            </div>
            {isDisplayableImageUrl(activeTicket.scenePhoto) ? (
              <button
                type="button"
                className="group relative block w-full overflow-hidden rounded-sm border border-slate-200 bg-slate-100 hover:border-brand-500 transition-colors"
                onClick={() => setPreviewPhoto({ url: activeTicket.scenePhoto!, title: `Ảnh hiện trường: ${activeTicket.title} (${activeTicket.ticketCode || activeTicket.id})` })}
              >
                <img
                  src={activeTicket.scenePhoto}
                  alt="Ảnh hiện trường"
                  className="max-h-44 w-full object-contain mx-auto transition-transform group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                  Xem ảnh lớn
                </div>
              </button>
            ) : activeTicket.scenePhoto ? (
              <p className="text-xs text-slate-600">
                Đã đính kèm tệp ảnh (<span className="font-mono">{activeTicket.scenePhoto}</span>).
              </p>
            ) : (
              <p className="text-xs text-slate-400 italic">Không có ảnh hiện trường đính kèm.</p>
            )}
          </div>

          {/* Resolution & Parts (if completed or has resolution) */}
          {(activeTicket.status === "Hoàn thành" || activeTicket.resolution) && (
            <div className="mt-4 rounded-sm border border-success-200 bg-success-50/30 p-3.5 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-success-800 mb-2">
                Kết quả nghiệm thu kỹ thuật
              </h4>
              {activeTicket.resolution ? (
                <p className="text-xs text-slate-800 leading-relaxed font-medium bg-white p-2.5 rounded-sm border border-success-100">
                  {activeTicket.resolution}
                </p>
              ) : (
                <p className="text-xs text-slate-500 italic">Chưa có mô tả kết quả xử lý.</p>
              )}
              {activeTicket.completedAt && (
                <p className="mt-2 text-[11px] text-slate-500">
                  Thời điểm hoàn thành: <span className="font-mono text-slate-700">{new Date(activeTicket.completedAt).toLocaleString("vi-VN")}</span>
                </p>
              )}

              {/* Completion Photo */}
              <div className="mt-3 pt-3 border-t border-success-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">Ảnh nghiệm thu sau hoàn thành:</span>
                  {isDisplayableImageUrl(activeTicket.completionPhoto) && (
                    <span className="text-[11px] text-brand-600 font-medium">Bấm để phóng to</span>
                  )}
                </div>
                {isDisplayableImageUrl(activeTicket.completionPhoto) ? (
                  <button
                    type="button"
                    className="group relative block w-full overflow-hidden rounded-sm border border-slate-200 bg-white hover:border-brand-500 transition-colors"
                    onClick={() => setPreviewPhoto({ url: activeTicket.completionPhoto!, title: `Ảnh nghiệm thu: ${activeTicket.title} (${activeTicket.ticketCode || activeTicket.id})` })}
                  >
                    <img
                      src={activeTicket.completionPhoto}
                      alt="Ảnh nghiệm thu"
                      className="max-h-44 w-full object-contain mx-auto transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                      Xem ảnh lớn
                    </div>
                  </button>
                ) : activeTicket.completionPhoto ? (
                  <p className="text-xs text-slate-600">
                    Đã đính kèm tệp ảnh (<span className="font-mono">{activeTicket.completionPhoto}</span>).
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 italic">Không có ảnh nghiệm thu sau hoàn thành.</p>
                )}
              </div>

              {/* Parts list & Costs (shown when present) */}
              {((activeTicket.parts && activeTicket.parts.length > 0) || (activeTicket.cost ?? 0) > 0) && (
                <div className="mt-3 pt-3 border-t border-success-100">
                  <h5 className="text-xs font-semibold text-slate-700 mb-2">Danh mục linh kiện thực tế:</h5>
                  {activeTicket.parts && activeTicket.parts.length > 0 ? (
                    <div className="overflow-x-auto rounded-sm border border-slate-200 bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="p-2 font-semibold">Tên vật tư</th>
                            <th className="p-2 font-semibold text-center">SL</th>
                            <th className="p-2 font-semibold text-right">Đơn giá</th>
                            <th className="p-2 font-semibold text-right">Thành tiền</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {activeTicket.parts.map((p, idx) => (
                            <tr key={idx}>
                              <td className="p-2 text-slate-900 font-medium">{p.name}</td>
                              <td className="p-2 text-center font-mono text-slate-700">{p.quantity}</td>
                              <td className="p-2 text-right font-mono text-slate-700">{money(p.unitCost)}</td>
                              <td className="p-2 text-right font-mono font-semibold text-slate-900">{money(p.quantity * p.unitCost)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="border-t border-slate-200 bg-slate-50 font-bold">
                          <tr>
                            <td colSpan={3} className="p-2 text-slate-700">Tổng chi phí vật tư:</td>
                            <td className="p-2 text-right font-mono text-danger-600">
                              {money(activeTicket.parts.reduce((sum, p) => sum + p.quantity * p.unitCost, 0))}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-xs text-slate-600 bg-white p-2.5 rounded-sm border border-slate-100">
                      <span>Chi phí vật tư</span>
                      <span className="font-bold text-slate-900">{money(activeTicket.cost ?? 0)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {activeTicket.status !== "Hoàn thành" && (
            <div className="mt-6 rounded-sm border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-heading text-sm font-bold text-slate-900">
                Giao việc cho kỹ thuật viên
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Chỉ định kỹ thuật viên phụ trách và đặt hạn hoàn thành (FR-18).
              </p>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-sm border border-slate-200 bg-white px-3 py-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Cấp độ ưu tiên (theo phiếu báo)
                  </span>
                  <PriorityTag priority={activeTicket.priority} />
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Kỹ thuật viên phụ trách
                  </span>
                  <select
                    className="focus-ring h-10 w-full rounded-sm border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                    value={dispatchTech}
                    onChange={(e) => setDispatchTechDraft(e.target.value)}
                  >
                    <option value="">Chọn kỹ thuật viên</option>
                    {activeTechnicians.map((technician) => (
                      <option key={technician.id} value={technician.id}>{technician.fullName}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Hạn hoàn thành (Ngày chót)
                  </span>
                  <input
                    type="date"
                    className="focus-ring h-10 w-full rounded-sm border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                    min={todayDateInput}
                    value={dispatchDeadline}
                    onChange={(e) => setDispatchDeadlineDraft(e.target.value)}
                    required
                  />
                </label>

                <Button
                  label="Xác nhận giao việc"
                  disabled={assignPending}
                  className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-sm bg-brand-500 text-sm font-semibold text-white hover:bg-brand-600 active:translate-y-[1px] disabled:opacity-50"
                  onClick={async () => {
                    const technician = activeTechnicians.find((item) => item.id === dispatchTech);
                    if (!technician || !dispatchDeadline) {
                      showToast("Vui lòng chọn kỹ thuật viên đang hoạt động và hạn xử lý.");
                      return;
                    }
                    const finalDeadline = formatDateInputToDisplay(dispatchDeadline);
                    setAssignPending(true);
                    try {
                      await onAssign(activeTicket.id, dispatchTech, activeTicket.priority, finalDeadline);
                      setTicket({
                        ...activeTicket,
                        assigneeStaffId: dispatchTech,
                        assignee: technician.fullName,
                        deadline: finalDeadline,
                        status: activeTicket.status === "Chưa phân công" ? "Mới giao" : activeTicket.status,
                      });
                      showToast(`Đã giao việc ${activeTicket.ticketCode || activeTicket.id} cho ${technician.fullName}`);
                    } catch (err) {
                      showToast(err instanceof Error ? err.message : "Không thể giao việc. Vui lòng thử lại.");
                    } finally {
                      setAssignPending(false);
                    }
                  }}
                >
                  <Icon name="check" className="size-4" />
                  {assignPending ? "Đang lưu..." : "Giao việc cho kỹ thuật viên"}
                </Button>
              </div>
            </div>
          )}
        </Drawer>
      )}

      {activeViol && (
        <Drawer
          title={activeViol.tenantName}
          subtitle={`${activeViol.violationCode || activeViol.id}${activeViol.tenantCode ? ` · ${activeViol.tenantCode}` : ""}`}
          onClose={() => {
            setViol(null);
            setEditingViol(false);
            setConfirmDeleteViol(false);
          }}
        >
          <Badge tone={lvlTone(activeViol.level)}>
            {activeViol.level}
            {activeViol.fine ? ` · ${money(activeViol.fine)}` : ""}
          </Badge>
          {editingViol ? (
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Ngày xảy ra
                <input
                  type="date"
                  className={inputCls}
                  value={editViolForm.date}
                  onChange={(e) => setEditViolForm({ ...editViolForm, date: e.target.value })}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Loại vi phạm
                <select
                  className={inputCls}
                  value={editViolForm.type}
                  onChange={(e) => setEditViolForm({ ...editViolForm, type: e.target.value })}
                >
                  {violationTypes.map((type) => <option key={type}>{type}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Hình thức xử lý
                <select
                  className={inputCls}
                  value={editViolForm.level}
                  onChange={(e) => setEditViolForm({ ...editViolForm, level: e.target.value })}
                >
                  {["Nhắc nhở", "Cảnh cáo", "Phạt tiền"].map((level) => <option key={level}>{level}</option>)}
                </select>
              </label>
              {editViolForm.level === "Phạt tiền" && (
                <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                  Số tiền phạt (chỉ ghi nhận)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className={inputCls}
                    value={editViolForm.fine}
                    onChange={(e) => setEditViolForm({ ...editViolForm, fine: e.target.value })}
                  />
                </label>
              )}
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Ghi chú
                <textarea
                  className={`${inputCls} h-24 py-3`}
                  value={editViolForm.note}
                  onChange={(e) => setEditViolForm({ ...editViolForm, note: e.target.value })}
                />
              </label>
              <div className="flex gap-2">
                <Button
                  label="Hủy sửa"
                  className="flex-1 h-10 rounded-sm border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  onClick={() => setEditingViol(false)}
                >
                  Hủy
                </Button>
                <Button
                  label="Lưu thay đổi"
                  disabled={updateViolationMutation.isPending}
                  className="flex-1 h-10 rounded-sm bg-brand-500 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                  onClick={submitEditViolation}
                >
                  {updateViolationMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <dl className="mt-5 divide-y divide-slate-100 rounded-sm border border-slate-200 text-sm">
                {[
                  ["Loại vi phạm", activeViol.type],
                  ["Ngày xảy ra", activeViol.date],
                  [
                    "Người thuê",
                    `${activeViol.tenantName}${activeViol.tenantPhone ? ` · ${activeViol.tenantPhone}` : ""}`,
                  ],
                  ["Người lập", activeViol.issuedByStaffName || "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-3.5">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="text-right font-medium text-slate-900">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 rounded-sm bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                {violDetailLoading && !activeViol.note
                  ? "Đang tải ghi chú..."
                  : activeViol.note || "Không có ghi chú."}
              </p>
              <div className="mt-6 grid gap-2">
                {!env.USE_MOCK && (
                  <div className="flex gap-2">
                    <Button
                      label="Chỉnh sửa"
                      className="flex-1 h-10 rounded-sm border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:translate-y-[1px]"
                      onClick={() => {
                        setEditViolForm({
                          date: activeViol.occurredOn || parseDeadlineToDateInput(activeViol.date, todayDateInput),
                          type: activeViol.type,
                          level: activeViol.level,
                          fine: activeViol.fine ? String(activeViol.fine) : "",
                          note: activeViol.note,
                        });
                        setEditingViol(true);
                        setConfirmDeleteViol(false);
                      }}
                    >
                      Chỉnh sửa
                    </Button>
                    {confirmDeleteViol ? (
                      <Button
                        label="Xác nhận xóa"
                        disabled={deleteViolationMutation.isPending}
                        className="flex-1 h-10 rounded-sm bg-danger-600 text-sm font-semibold text-white hover:bg-danger-700 disabled:opacity-50"
                        onClick={handleDeleteViolation}
                      >
                        {deleteViolationMutation.isPending ? "Đang xóa..." : "Xác nhận xóa"}
                      </Button>
                    ) : (
                      <Button
                        label="Xóa biên bản"
                        className="flex-1 h-10 rounded-sm border border-danger-200 text-sm font-semibold text-danger-600 hover:bg-danger-50"
                        onClick={() => setConfirmDeleteViol(true)}
                      >
                        Xóa biên bản
                      </Button>
                    )}
                  </div>
                )}
                <Button
                  label="Đóng"
                  className="h-10 rounded-sm border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:translate-y-[1px]"
                  onClick={() => {
                    setViol(null);
                    setEditingViol(false);
                    setConfirmDeleteViol(false);
                  }}
                >
                  Đóng
                </Button>
              </div>
            </>
          )}
        </Drawer>
      )}

      {open && (
        <Modal
          title="Ghi nhận vi phạm"
          description="Ghi nhận vi phạm và thông báo cho người thuê. Tiền phạt không tạo khoản thu."
          onClose={() => setOpen(false)}
        >
          <div className="grid gap-4 p-6">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Người thuê
              <select className={inputCls} value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })}>
                <option value="">Chọn người thuê đang cư trú</option>
                {tenants.filter((tenant) => tenant.status !== "Đã trả phòng").map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>{tenant.name} · {tenant.id} · {tenant.room}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Ngày xảy ra
              <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Loại vi phạm
              <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {violationTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Hình thức xử lý
              <select className={inputCls} value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {["Nhắc nhở", "Cảnh cáo", "Phạt tiền"].map((level) => <option key={level}>{level}</option>)}
              </select>
            </label>
            {form.level === "Phạt tiền" && (
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Số tiền phạt (chỉ ghi nhận)
                <input type="number" min="1" step="1" className={inputCls} value={form.fine} onChange={(e) => setForm({ ...form, fine: e.target.value })} />
              </label>
            )}
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Ghi chú
              <textarea
                className={`${inputCls} h-24 py-4`}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button
                label="Hủy"
                className="h-10 rounded-sm border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:translate-y-[1px]"
                onClick={() => setOpen(false)}
              >
                Hủy
              </Button>
              <Button
                label="Lưu"
                disabled={createViolationMutation.isPending}
                className="h-10 rounded-sm bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600 active:translate-y-[1px] disabled:opacity-50"
                onClick={submit}
              >
                {createViolationMutation.isPending ? "Đang lưu..." : "Ghi nhận vi phạm"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {previewPhoto && (
        <Modal
          title={previewPhoto.title}
          onClose={() => setPreviewPhoto(null)}
          wide
        >
          <div className="p-6 text-center">
            <img
              src={previewPhoto.url}
              alt={previewPhoto.title}
              className="max-h-[70vh] mx-auto rounded-sm border border-slate-200 object-contain shadow-xs"
            />
            <div className="mt-4 flex justify-center">
              <Button
                className="h-9 rounded-sm border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => setPreviewPhoto(null)}
              >
                Đóng
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
