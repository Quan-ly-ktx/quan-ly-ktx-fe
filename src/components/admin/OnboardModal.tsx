import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/UIElements";
import { onboardTenant, money } from "../../services/mockData";
import type { RoomRecord, Gender } from "../../types";

export function OnboardModal({
  rooms,
  onClose,
  showToast,
}: {
  rooms: RoomRecord[];
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("Nam");
  const [cccd, setCccd] = useState("079203009999");
  const [phone, setPhone] = useState("0909123456");
  const [email, setEmail] = useState("");
  const [school, setSchool] = useState("ĐH Bách Khoa");
  const [startDate, setStartDate] = useState("2026-03-01");
  const [endDate, setEndDate] = useState("2027-02-28");

  const suitableRooms = rooms.filter(
    (r) => r.status === "active" && r.gender === gender && r.slots.some((s) => s.status === "Trống sẵn sàng")
  );

  const [selectedRoomId, setSelectedRoomId] = useState(
    () => rooms.find((r) => r.status === "active" && r.gender === "Nam" && r.slots.some((s) => s.status === "Trống sẵn sàng"))?.id || ""
  );

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
  const availableSlots = selectedRoom
    ? selectedRoom.slots.filter((s) => s.status === "Trống sẵn sàng")
    : [];

  const [selectedBedId, setSelectedBedId] = useState(
    () => availableSlots[0]?.id || ""
  );

  const handleGenderChange = (newGender: Gender) => {
    setGender(newGender);
    const roomsForGender = rooms.filter(
      (r) => r.status === "active" && r.gender === newGender && r.slots.some((s) => s.status === "Trống sẵn sàng")
    );
    if (roomsForGender.length > 0) {
      const firstRoom = roomsForGender[0];
      setSelectedRoomId(firstRoom.id);
      const freeSlots = firstRoom.slots.filter((s) => s.status === "Trống sẵn sàng");
      setSelectedBedId(freeSlots[0]?.id || "");
    } else {
      setSelectedRoomId("");
      setSelectedBedId("");
    }
  };

  const handleRoomChange = (roomId: string) => {
    setSelectedRoomId(roomId);
    const rm = rooms.find((r) => r.id === roomId);
    const freeSlots = rm ? rm.slots.filter((s) => s.status === "Trống sẵn sàng") : [];
    setSelectedBedId(freeSlots[0]?.id || "");
  };

  const deposit = selectedRoom ? selectedRoom.basePrice : 0;
  const firstMonthRent = selectedRoom ? selectedRoom.basePrice : 0;
  const totalUpfront = deposit + firstMonthRent;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Vui lòng nhập họ và tên người thuê");
      return;
    }
    if (!selectedRoomId || !selectedBedId) {
      showToast("Vui lòng chọn phòng và giường còn trống phù hợp");
      return;
    }

    try {
      const result = onboardTenant({
        name: name.trim(),
        gender,
        cccd: cccd.trim(),
        phone: phone.trim(),
        email: email.trim() || `${phone.trim()}@student.university.edu.vn`,
        school: school.trim(),
        roomId: selectedRoomId,
        bedId: selectedBedId,
        startDate,
        endDate,
        deposit,
      });

      showToast(
        `Tiếp nhận thành công! Tạo HĐ ${result.contractId} & Hóa đơn đầu kỳ ${result.invoiceId}`
      );
      onClose();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Có lỗi xảy ra khi tiếp nhận người thuê");
    }
  };

  return (
    <Modal title="Quy trình Tiếp nhận người thuê mới (Onboarding)" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
        {/* Step Guide Banner */}
        <div className="rounded-sm bg-brand-50 border border-brand-200 p-3.5 text-brand-900 flex items-start gap-3">
          <div className="size-5 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-2xs shrink-0 mt-0.5">
            i
          </div>
          <div className="space-y-1">
            <p className="font-bold text-brand-900 text-xs">Chuỗi nghiệp vụ tự động (BR-01 đến BR-05):</p>
            <p className="text-2xs text-brand-700 leading-relaxed">
              1. Tạo hồ sơ người thuê · 2. Giữ chỗ giường & cập nhật sức chứa · 3. Khởi tạo Hợp đồng thuê lưu trú · 4. Tự động phát hành Hóa đơn đầu kỳ (Cọc 1 tháng + Tiền phòng tháng đầu).
            </p>
          </div>
        </div>

        {/* Section 1: Tenant Information */}
        <div className="space-y-3">
          <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
            1. Thông tin người thuê
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Họ và tên <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Giới tính <span className="text-red-500">*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => handleGenderChange(e.target.value as Gender)}
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-medium"
              >
                <option value="Nam">Nam (Xếp phòng Nam)</option>
                <option value="Nữ">Nữ (Xếp phòng Nữ)</option>
              </select>
            </div>

            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Số CCCD / CMND <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={cccd}
                onChange={(e) => setCccd(e.target.value)}
                placeholder="07920300xxxx"
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Số điện thoại <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0909123456"
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Trường đại học / Cơ quan
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="ĐH Bách Khoa, ĐH KHTN..."
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Email nhận hóa đơn
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com (để trống sẽ dùng SĐT)"
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Room & Bed Placement */}
        <div className="space-y-3">
          <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
            2. Xếp phòng & Chỉ định vị trí giường
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Phòng trống khả dụng ({gender}) <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => handleRoomChange(e.target.value)}
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-semibold"
              >
                {suitableRooms.length === 0 ? (
                  <option value="">Không có phòng {gender} nào còn giường trống</option>
                ) : (
                  suitableRooms.map((r) => {
                    const freeCount = r.slots.filter((s) => s.status === "Trống sẵn sàng").length;
                    return (
                      <option key={r.id} value={r.id}>
                        {r.code} · Tầng {r.floor} ({freeCount}/{r.capacity} giường trống) - {money(r.basePrice)}/tháng
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Vị trí giường trống <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedBedId}
                onChange={(e) => setSelectedBedId(e.target.value)}
                disabled={availableSlots.length === 0}
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-semibold"
              >
                {availableSlots.length === 0 ? (
                  <option value="">(Chưa chọn phòng hoặc hết giường)</option>
                ) : (
                  availableSlots.map((s) => (
                    <option key={s.id} value={s.id}>
                      Giường {s.label} ({s.id})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Contract Term & Billing */}
        <div className="space-y-3">
          <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
            3. Thời hạn hợp đồng & Chi phí đầu kỳ
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Ngày bắt đầu lưu trú <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 uppercase mb-1">
                Ngày kết thúc dự kiến <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 text-xs font-medium"
              />
            </div>
          </div>

          {/* Billing Preview Card */}
          <div className="rounded-sm border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-slate-600">
              <span>Tiền đặt cọc (1 tháng tiền phòng):</span>
              <span className="font-mono font-semibold">{money(deposit)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Tiền phòng tháng đầu ({startDate.slice(0, 7)}):</span>
              <span className="font-mono font-semibold">{money(firstMonthRent)}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex items-center justify-between font-bold text-slate-900">
              <span>Tổng tiền hóa đơn đầu kỳ:</span>
              <span className="font-mono text-sm text-brand-600">{money(totalUpfront)}</span>
            </div>
            <p className="text-2xs text-slate-400 italic">
              * Hóa đơn đầu kỳ sẽ được tạo ở trạng thái Chờ thu tiền. Sinh viên có thể thanh toán tiền mặt hoặc chuyển khoản QR.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            type="button"
            label="Hủy"
            onClick={onClose}
            className="h-8 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            label="Hoàn tất tiếp nhận"
            className="h-8 px-5 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700 shadow-xs cursor-pointer"
          >
            ✓ Tiếp nhận & Khởi tạo Hợp đồng
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default OnboardModal;
