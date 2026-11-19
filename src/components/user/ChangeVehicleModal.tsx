import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/UIElements";
import { requestVehicleChange } from "../../services/mockData";
import type { TenantVehicle } from "../../types";

export function ChangeVehicleModal({
  vehicle,
  onClose,
  showToast,
}: {
  vehicle: TenantVehicle;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [newPlate, setNewPlate] = useState("");
  const [newBrand, setNewBrand] = useState("Honda Air Blade");
  const [newType, setNewType] = useState("Xe máy");
  const [reason, setReason] = useState("Đổi xe cá nhân mới, muốn giữ nguyên thẻ cũ");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlate.trim()) {
      showToast("Vui lòng nhập biển số xe mới.");
      return;
    }
    requestVehicleChange({
      tenantId: vehicle.tenantId,
      tenantName: vehicle.tenantName,
      room: vehicle.room,
      oldVehicleId: vehicle.id,
      oldPlate: vehicle.plate,
      cardCode: vehicle.cardCode || "TX-OLD",
      newVehicle: {
        plate: newPlate.trim().toUpperCase(),
        brand: newBrand,
        type: newType,
      },
      reason,
    });
    showToast(`Đã gửi yêu cầu đổi xe giữ thẻ ${vehicle.cardCode}. Ban quản lý sẽ phê duyệt.`);
    onClose();
  };

  return (
    <Modal title="Yêu cầu đổi xe - Giữ nguyên mã thẻ vật lý (BR-10)" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <div className="rounded-sm border border-brand-200 bg-brand-50 p-2.5 text-brand-800">
          Mã thẻ xe vật lý hiện tại <strong className="font-mono">{vehicle.cardCode}</strong> của bạn sẽ được giữ nguyên sau khi Quản lý duyệt.
        </div>

        <p className="text-slate-600">
          Xe hiện tại: <strong className="font-mono">{vehicle.plate}</strong> ({vehicle.brand})
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Biển số xe mới *
          <input
            type="text"
            placeholder="VD: 59X1-555.66"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono font-bold"
            value={newPlate}
            onChange={(e) => setNewPlate(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Hãng & Dòng xe mới
          <input
            type="text"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Loại xe
          <select
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 bg-white"
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
          >
            <option value="Xe máy">Xe máy</option>
            <option value="Xe đạp điện">Xe đạp điện</option>
            <option value="Xe đạp">Xe đạp</option>
          </select>
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Lý do đổi xe
          <input
            type="text"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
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
            label="Gửi yêu cầu"
            className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700 cursor-pointer"
          >
            Gửi yêu cầu đổi xe
          </Button>
        </div>
      </form>
    </Modal>
  );
}
