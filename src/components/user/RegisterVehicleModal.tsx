import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/UIElements";
import { registerVehicle } from "../../services/mockData";
import type { TenantRecord } from "../../types";

export function RegisterVehicleModal({
  tenant,
  onClose,
  showToast,
}: {
  tenant: TenantRecord;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [plate, setPlate] = useState("");
  const [brand, setBrand] = useState("Honda Wave Alpha");
  const [type, setType] = useState("Xe máy");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim()) {
      showToast("Vui lòng nhập biển số xe.");
      return;
    }
    registerVehicle({
      tenantId: tenant.id,
      tenantName: tenant.name,
      room: tenant.room,
      plate: plate.trim().toUpperCase(),
      brand,
      type,
    });
    showToast(`Đã gửi đăng ký xe ${plate.trim().toUpperCase()}. Ban quản lý sẽ cấp thẻ.`);
    onClose();
  };

  return (
    <Modal title="Đăng ký gửi phương tiện mới" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <label className="grid gap-1 font-semibold text-slate-700">
          Biển số xe *
          <input
            type="text"
            placeholder="VD: 29B1-999.88"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono font-bold"
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Hãng & Dòng xe
          <input
            type="text"
            placeholder="VD: Honda Vision / VinFast Evo"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Loại phương tiện
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
          >
            <option value="Xe máy">Xe máy xăng</option>
            <option value="Xe máy điện">Xe máy điện</option>
            <option value="Xe đạp điện">Xe đạp điện</option>
          </select>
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
            label="Gửi đăng ký"
            className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700 cursor-pointer"
          >
            Gửi yêu cầu cấp thẻ
          </Button>
        </div>
      </form>
    </Modal>
  );
}
