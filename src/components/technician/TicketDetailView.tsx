import { useState } from "react";
import { Icon } from "../common/Icons";
import { PriorityTag, Button } from "../common/UIElements";
import { money, updateTicket } from "../../services/mockData";
import type { Ticket, RepairMaterial } from "../../types";

function getCompletedTimestamp(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 16);
}

export function TicketDetailView({
  ticket,
  onBack,
  showToast,
}: {
  ticket: Ticket;
  onBack: () => void;
  showToast: (m: string) => void;
}) {
  const [materials, setMaterials] = useState<RepairMaterial[]>(ticket.materials || ticket.parts || []);
  const [matName, setMatName] = useState("");
  const [matPrice, setMatPrice] = useState("85000");
  const [matQty, setMatQty] = useState(1);
  const [resolution, setResolution] = useState(ticket.resolution || "");
  const [submitting, setSubmitting] = useState(false);

  const totalMaterialCost = materials.reduce((sum, m) => sum + m.unitPrice * m.quantity, 0);

  const handleStartWorking = () => {
    updateTicket(ticket.id, { status: "Đang xử lý" });
    showToast(`Đã bắt đầu xử lý phiếu ${ticket.id}`);
  };

  const handleAddMaterial = () => {
    if (!matName.trim()) {
      showToast("Vui lòng nhập tên vật tư / linh kiện.");
      return;
    }
    const numPrice = Number(matPrice.replace(/\D/g, "")) || 0;
    setMaterials([...materials, { name: matName.trim(), unitPrice: numPrice, quantity: matQty }]);
    setMatName("");
    setMatPrice("100000");
    setMatQty(1);
    showToast("Đã thêm linh kiện vào danh mục thay thế.");
  };

  const handleCompleteTicket = () => {
    setSubmitting(true);
    updateTicket(ticket.id, {
      status: "Hoàn thành",
      resolution: resolution.trim() || "Đã hoàn thành sửa chữa và nghiệm thu an toàn.",
      materials,
      parts: materials,
      cost: totalMaterialCost,
      completedAt: getCompletedTimestamp(),
    });
    setSubmitting(false);
    showToast(`Đã hoàn tất phiếu sự cố ${ticket.id}`);
    onBack();
  };

  return (
    <div className="p-4 text-xs space-y-3 font-sans">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
      >
        <Icon name="chevron" className="size-3.5 rotate-180" />
        <span>Quay lại danh sách</span>
      </button>

      {/* Ticket Details */}
      <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-2xs font-bold text-slate-400">{ticket.id}</span>
          <PriorityTag priority={ticket.priority} />
        </div>
        <h2 className="text-sm font-bold text-slate-900">{ticket.title}</h2>
        <div className="flex flex-wrap gap-2 text-2xs text-slate-500">
          <span className="rounded-xs bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
            Phòng {ticket.room} {ticket.bed ? `· Giường ${ticket.bed}` : ""}
          </span>
          <span className="rounded-xs bg-slate-100 px-2 py-0.5">{ticket.category}</span>
          <span className="rounded-xs bg-slate-100 px-2 py-0.5">{ticket.createdAt}</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 bg-slate-50 p-2.5 rounded-xs border border-slate-100">
          {ticket.description}
        </p>

        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-2xs text-slate-600">
          <span>Người báo: <strong className="text-slate-800">{ticket.reporter}</strong></span>
          <a href={`tel:${ticket.phone}`} className="flex items-center gap-1 text-brand-600 font-semibold">
            <Icon name="phone" className="size-3" />
            <span>{ticket.phone}</span>
          </a>
        </div>
      </div>

      {ticket.status === "Mới giao" && (
        <Button
          label="Bắt đầu xử lý"
          className="h-10 w-full rounded-sm bg-brand-600 font-semibold text-white hover:bg-brand-700 cursor-pointer"
          onClick={handleStartWorking}
        >
          Nhận & Bắt đầu xử lý sự cố
        </Button>
      )}

      {ticket.status === "Đang xử lý" && (
        <div className="space-y-3">
          {/* Materials Declaration */}
          <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-xs">Kê khai linh kiện / vật tư thay thế</h3>
            <div className="grid gap-2">
              <input
                type="text"
                placeholder="Tên linh kiện / vật tư (vd: Bóng tuýp LED 18W)"
                value={matName}
                onChange={(e) => setMatName(e.target.value)}
                className="h-9 w-full rounded-sm border border-slate-200 px-2.5 text-xs outline-none focus:border-brand-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Đơn giá (VNĐ)"
                  value={matPrice}
                  onChange={(e) => setMatPrice(e.target.value)}
                  className="h-9 w-full rounded-sm border border-slate-200 px-2.5 text-xs outline-none focus:border-brand-500 font-mono"
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Số lượng"
                  value={matQty}
                  onChange={(e) => setMatQty(Number(e.target.value))}
                  className="h-9 w-full rounded-sm border border-slate-200 px-2.5 text-xs outline-none focus:border-brand-500 font-mono"
                />
              </div>
              <Button
                label="Thêm vật tư"
                className="h-8 rounded-sm border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                onClick={handleAddMaterial}
              >
                + Thêm vật tư
              </Button>
            </div>

            {/* List */}
            {materials.length > 0 && (
              <div className="border-t border-slate-100 pt-2 space-y-1.5">
                {materials.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between text-2xs py-1 border-b border-slate-50">
                    <span className="font-medium text-slate-700">{m.name} x{m.quantity}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-600">{money(m.unitPrice * m.quantity)}</span>
                      <button
                        type="button"
                        onClick={() => setMaterials(materials.filter((_, i) => i !== idx))}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Icon name="close" className="size-3" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-xs pt-1.5 text-slate-900">
                  <span>Tổng chi phí vật tư:</span>
                  <span className="font-mono text-brand-700">{money(totalMaterialCost)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Resolution Notes */}
          <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-xs space-y-1.5">
            <h3 className="font-bold text-slate-900 text-xs">Biện pháp xử lý / Nghiệm thu</h3>
            <textarea
              className="h-20 w-full rounded-sm border border-slate-200 p-2.5 text-xs outline-none focus:border-brand-500 resize-none"
              placeholder="Ghi nhận phương án sửa chữa, nghiệm thu an toàn..."
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
            />
          </div>

          <Button
            label="Hoàn tất sự cố"
            className="h-10 w-full rounded-sm bg-emerald-600 font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            disabled={submitting}
            onClick={handleCompleteTicket}
          >
            Xác nhận hoàn thành sự cố
          </Button>
        </div>
      )}

      {ticket.status === "Hoàn thành" && (
        <div className="rounded-sm border border-emerald-200 bg-emerald-50/40 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-700 font-bold">
            <Icon name="check" className="size-4" />
            <span>Sự cố đã được hoàn thành</span>
          </div>
          <p className="text-2xs text-slate-600">
            <strong>Kết quả:</strong> {ticket.resolution || "Đã sửa chữa xong."}
          </p>
          {ticket.cost ? (
            <p className="text-2xs text-slate-600">
              <strong>Tổng chi phí vật tư:</strong>{" "}
              <span className="font-mono font-bold text-brand-700">{money(ticket.cost)}</span>
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
