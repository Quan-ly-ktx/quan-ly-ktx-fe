import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/UIElements";
import { createTicket } from "../../services/mockData";
import type { TenantRecord } from "../../types";

export function NewTicketModal({
  tenant,
  onClose,
  showToast,
}: {
  tenant: TenantRecord;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [category, setCategory] = useState("Điện nước");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast("Vui lòng điền đầy đủ tiêu đề và mô tả sự cố.");
      return;
    }
    // Strictly per SRS v3.4.1: NO urgency dropdown for students!
    createTicket({
      room: tenant.room,
      bed: tenant.bed,
      category,
      title: title.trim(),
      description: description.trim(),
      reporter: tenant.name,
      phone: tenant.phone,
      reporterTenantId: tenant.id,
    });
    showToast("Đã gửi yêu cầu báo hỏng. Kỹ thuật viên sẽ tiếp nhận.");
    onClose();
  };

  return (
    <Modal
      title="Báo hỏng trang thiết bị"
      description="Biểu mẫu chỉ ghi nhận danh mục và mô tả sự cố (không chọn mức độ khẩn cấp theo SRS v3.4.1)"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <label className="grid gap-1 font-semibold text-slate-700">
          Danh mục sự cố
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
          >
            <option value="Điện nước">Điện nước</option>
            <option value="Điều hòa">Điều hòa</option>
            <option value="Khóa cửa & Mộc">Khóa cửa & Nội thất</option>
            <option value="Thiết bị vệ sinh">Thiết bị vệ sinh</option>
            <option value="Khác">Khác</option>
          </select>
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Tiêu đề sự cố *
          <input
            type="text"
            placeholder="VD: Rò rỉ nước dưới bồn rửa mặt"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Mô tả chi tiết sự cố *
          <textarea
            placeholder="Mô tả hiện tượng, vị trí cụ thể trong phòng..."
            className="h-24 rounded-sm border border-slate-200 p-2.5 outline-none focus:border-brand-500 resize-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button
            label="Hủy"
            className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 cursor-pointer"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            label="Gửi sự cố"
            className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700 cursor-pointer"
          >
            Gửi yêu cầu báo hỏng
          </Button>
        </div>
      </form>
    </Modal>
  );
}
