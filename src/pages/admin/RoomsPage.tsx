import React, { useState, useEffect } from "react";
import { Icon } from "../../components/common/Icons";
import { Modal } from "../../components/common/Modal";
import { Drawer } from "../../components/common/Drawer";
import { Button, Select, TagInput, PageHeader, Badge } from "../../components/common/UIElements";
import {
  mockStore,
  money,
  createRoom,
  updateRoom,
  archiveRoom,
  restoreRoom,
  deleteMistakenRoom,
  updateBedStatus,
} from "../../services/mockData";
import type { RoomRecord, Gender } from "../../types";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function RoomsPage({
  onOpenOnboard,
  showToast = () => {},
}: {
  onOpenOnboard?: () => void;
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [viewMode, setViewMode] = useState<"matrix" | "table">("matrix");
  const [filterFloor, setFilterFloor] = useState<string>("Tất cả");
  const [filterGender, setFilterGender] = useState<string>("Tất cả");
  const [detailRoom, setDetailRoom] = useState<RoomRecord | null>(null);
  const [addModal, setAddModal] = useState(false);
  const [editRoom, setEditRoom] = useState<RoomRecord | null>(null);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const rooms = snapshot.rooms;
  const floors = ["Tất cả", ...Array.from(new Set(rooms.map((r) => r.floor.toString()))).sort()];

  const filteredRooms = rooms.filter((r) => {
    if (filterFloor !== "Tất cả" && r.floor.toString() !== filterFloor) return false;
    if (filterGender !== "Tất cả" && r.gender !== filterGender) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Danh mục cơ sở"
        title="Quản lý Phòng & Giường"
        description="Ma trận trực quan quản lý từng vị trí giường, phân buồng cách ly giới tính và bảo trì thiết bị"
        actions={
          <div className="flex items-center gap-2">
            <div className="flex rounded-sm border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("matrix")}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-2xs font-bold rounded-xs transition-colors ${
                  viewMode === "matrix" ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon name="grid" className="size-3" /> Ma trận
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-2xs font-bold rounded-xs transition-colors ${
                  viewMode === "table" ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon name="file" className="size-3" /> Danh sách
              </button>
            </div>
            <Button
              label="Thêm phòng"
              className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
              onClick={() => setAddModal(true)}
            >
              + Thêm phòng
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className={`${card} p-3 flex flex-wrap items-center gap-3 text-xs`}>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">Tầng:</span>
          <Select
            label="Chọn tầng"
            value={filterFloor}
            onChange={setFilterFloor}
            options={floors}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">Giới tính:</span>
          <Select
            label="Chọn giới tính"
            value={filterGender}
            onChange={setFilterGender}
            options={["Tất cả", "Nam", "Nữ"]}
            className="w-28"
          />
        </div>
        <div className="ml-auto hidden md:flex items-center gap-3 text-2xs text-slate-500">
          <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-brand-500" /> Đang ở</span>
          <span className="flex items-center gap-1"><span className="size-2 rounded-full border border-dashed border-slate-400" /> Trống</span>
          <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-amber-500" /> Bảo trì</span>
        </div>
      </div>

      {/* Matrix Mode */}
      {viewMode === "matrix" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRooms.map((room) => {
            const occupied = room.slots.filter((s) => s.status === "Đang ở").length;
            const isFull = occupied === room.capacity;
            return (
              <div
                key={room.id}
                onClick={() => setDetailRoom(room)}
                className={`cursor-pointer rounded-sm border p-4 transition-all hover:shadow-md ${
                  room.status === "archived"
                    ? "bg-slate-100 border-slate-300 opacity-60"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-heading text-lg font-bold text-slate-900">P.{room.code}</span>
                    <span className="ml-2 text-2xs text-slate-400">Tầng {room.floor}</span>
                  </div>
                  <Badge tone={room.gender === "Nam" ? "brand" : "danger"}>
                    {room.gender}
                  </Badge>
                </div>

                <div className="mt-2 text-xs font-semibold text-slate-700">
                  {money(room.basePrice)}/tháng
                </div>

                {/* Slots bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-2xs text-slate-500 mb-1">
                    <span>Sức chứa: {occupied}/{room.capacity}</span>
                    <span className={isFull ? "text-amber-600 font-bold" : "text-emerald-600 font-bold"}>
                      {isFull ? "Đã đầy" : `Còn ${room.capacity - occupied} chỗ`}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {room.slots.map((s) => (
                      <div
                        key={s.id}
                        title={`${s.label}: ${s.status}${s.tenantName ? ` (${s.tenantName})` : ""}`}
                        className={`h-4 rounded-xs border text-[9px] flex items-center justify-center font-bold ${
                          s.status === "Đang ở"
                            ? "bg-brand-500 border-brand-600 text-white"
                            : s.status === "Đang bảo dưỡng"
                            ? "bg-amber-400 border-amber-500 text-white"
                            : "bg-slate-50 border-dashed border-slate-300 text-slate-400"
                        }`}
                      >
                        {s.id}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {room.amenities.slice(0, 2).map((a) => (
                    <span key={a} className="rounded-xs bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                      {a}
                    </span>
                  ))}
                  {room.amenities.length > 2 && (
                    <span className="rounded-xs bg-slate-100 px-1 py-0.5 text-[10px] text-slate-500">
                      +{room.amenities.length - 2}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table Mode */}
      {viewMode === "table" && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}>Số phòng</th>
                <th className={th}>Tầng</th>
                <th className={th}>Giới tính</th>
                <th className={th}>Sức chứa</th>
                <th className={th}>Đơn giá</th>
                <th className={th}>Tiện nghi</th>
                <th className={th}>Trạng thái</th>
                <th className={th}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map((room) => {
                const occupied = room.slots.filter((s) => s.status === "Đang ở").length;
                return (
                  <tr key={room.id} className="hover:bg-slate-50">
                    <td className={`${td} font-bold text-slate-900`}>Phòng {room.code}</td>
                    <td className={td}>Tầng {room.floor}</td>
                    <td className={td}>
                      <Badge tone={room.gender === "Nam" ? "brand" : "danger"}>{room.gender}</Badge>
                    </td>
                    <td className={td}>{occupied} / {room.capacity} giường</td>
                    <td className={`${td} font-mono font-bold text-slate-900`}>{money(room.basePrice)}</td>
                    <td className={td}>
                      <span className="text-2xs text-slate-600 truncate max-w-xs block">
                        {room.amenities.join(", ")}
                      </span>
                    </td>
                    <td className={td}>
                      <Badge tone={room.status === "active" ? "success" : "slate"}>
                        {room.status === "active" ? "Đang sử dụng" : "Đã lưu trữ"}
                      </Badge>
                    </td>
                    <td className={td}>
                      <button
                        type="button"
                        onClick={() => setDetailRoom(room)}
                        className="text-brand-600 hover:text-brand-700 font-semibold text-2xs mr-2 cursor-pointer"
                      >
                        Chi tiết
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditRoom(room)}
                        className="text-slate-500 hover:text-slate-700 text-2xs cursor-pointer"
                      >
                        Sửa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Room Detail Drawer */}
      {detailRoom && (
        <Drawer
          title={`Phòng ${detailRoom.code} - Tầng ${detailRoom.floor}`}
          subtitle={`Phân loại: Phòng ${detailRoom.gender}`}
          onClose={() => setDetailRoom(null)}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Đơn giá thuê cơ bản:</span>
              <span className="font-mono font-bold text-sm text-slate-900">{money(detailRoom.basePrice)}/tháng</span>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-2">Danh sách giường ({detailRoom.capacity})</h3>
              <div className="space-y-2">
                {detailRoom.slots.map((slot) => (
                  <div key={slot.id} className="rounded-sm border border-slate-200 p-3 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{slot.label} ({slot.id})</span>
                      <Badge
                        tone={
                          slot.status === "Đang ở"
                            ? "brand"
                            : slot.status === "Đang bảo dưỡng"
                            ? "warning"
                            : "success"
                        }
                      >
                        {slot.status}
                      </Badge>
                    </div>

                    {slot.status === "Đang ở" && (
                      <div className="text-2xs text-slate-600">
                        <p><span className="text-slate-400">Người thuê:</span> <strong className="text-slate-800">{slot.tenantName}</strong> ({slot.tenantId})</p>
                      </div>
                    )}

                    {slot.status === "Trống sẵn sàng" && (
                      <div className="flex gap-2 pt-1 border-t border-slate-50">
                        {onOpenOnboard && (
                          <button
                            type="button"
                            onClick={() => {
                              setDetailRoom(null);
                              onOpenOnboard();
                            }}
                            className="text-2xs text-brand-600 font-semibold hover:underline cursor-pointer"
                          >
                            + Xếp khách vào giường này
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            updateBedStatus(detailRoom.id, slot.id, "Đang bảo dưỡng");
                            showToast(`Đã chuyển ${slot.label} sang Đang bảo dưỡng.`);
                          }}
                          className="text-2xs text-amber-600 hover:underline ml-auto cursor-pointer"
                        >
                          Bảo trì
                        </button>
                      </div>
                    )}

                    {slot.status === "Đang bảo dưỡng" && (
                      <div className="pt-1 border-t border-slate-50">
                        <button
                          type="button"
                          onClick={() => {
                            updateBedStatus(detailRoom.id, slot.id, "Trống sẵn sàng");
                            showToast(`Đã mở lại ${slot.label} sẵn sàng nhận khách.`);
                          }}
                          className="text-2xs text-emerald-600 font-semibold hover:underline cursor-pointer"
                        >
                          Mở lại giường sẵn sàng
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-1">Tiện nghi phòng</h3>
              <div className="flex flex-wrap gap-1">
                {detailRoom.amenities.map((a) => (
                  <span key={a} className="rounded-xs bg-slate-100 px-2 py-0.5 text-2xs text-slate-700">
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {/* Room life-cycle actions */}
            <div className="border-t border-slate-200 pt-3 space-y-2">
              {detailRoom.status === "active" ? (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      archiveRoom(detailRoom.id);
                      showToast(`Đã lưu trữ phòng ${detailRoom.code}`);
                      setDetailRoom(null);
                    } catch (e) {
                      showToast(e instanceof Error ? e.message : "Không thể lưu trữ");
                    }
                  }}
                  className="w-full h-8 rounded-sm border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Lưu trữ phòng (Archive)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    restoreRoom(detailRoom.id);
                    showToast(`Đã khôi phục phòng ${detailRoom.code}`);
                    setDetailRoom(null);
                  }}
                  className="w-full h-8 rounded-sm bg-brand-600 text-white hover:bg-brand-700 text-xs font-semibold cursor-pointer"
                >
                  Khôi phục phòng hoạt động
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  try {
                    deleteMistakenRoom(detailRoom.id);
                    showToast(`Đã xóa phòng tạo nhầm ${detailRoom.code}`);
                    setDetailRoom(null);
                  } catch (e) {
                    showToast(e instanceof Error ? e.message : "Không thể xóa phòng");
                  }
                }}
                className="w-full h-8 rounded-sm border border-red-200 text-red-600 hover:bg-red-50 text-xs cursor-pointer"
              >
                Xóa phòng (chỉ áp dụng nếu tạo nhầm)
              </button>
            </div>
          </div>
        </Drawer>
      )}

      {/* Add Room Modal */}
      {addModal && (
        <AddRoomModal onClose={() => setAddModal(false)} showToast={showToast} />
      )}

      {/* Edit Room Modal */}
      {editRoom && (
        <EditRoomModal room={editRoom} onClose={() => setEditRoom(null)} showToast={showToast} />
      )}
    </div>
  );
}

function AddRoomModal({ onClose, showToast }: { onClose: () => void; showToast: (m: string) => void }) {
  const [code, setCode] = useState("");
  const [floor, setFloor] = useState(1);
  const [gender, setGender] = useState<Gender>("Nam");
  const [capacity, setCapacity] = useState(4);
  const [basePrice, setBasePrice] = useState(1800000);
  const [amenities, setAmenities] = useState<string[]>(["Điều hòa", "Nóng lạnh"]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      showToast("Vui lòng nhập số phòng.");
      return;
    }
    createRoom({
      code: code.trim(),
      floor,
      gender,
      capacity,
      basePrice,
      amenities,
    });
    showToast(`Đã thêm phòng ${code} thành công.`);
    onClose();
  };

  return (
    <Modal title="Thêm phòng mới vào cơ sở" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 font-semibold text-slate-700">
            Số phòng *
            <input
              type="text"
              placeholder="VD: 303"
              className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </label>
          <label className="grid gap-1 font-semibold text-slate-700">
            Tầng
            <input
              type="number"
              min="1"
              max="20"
              className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 font-semibold text-slate-700">
            Giới tính phòng *
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </label>
          <label className="grid gap-1 font-semibold text-slate-700">
            Sức chứa (số giường)
            <select
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            >
              {[2, 4, 6, 8].map((c) => (
                <option key={c} value={c}>{c} giường</option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1 font-semibold text-slate-700">
          Đơn giá thuê / tháng (VNĐ) *
          <input
            type="number"
            step="50000"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono"
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value))}
            required
          />
        </label>

        <TagInput
          label="Tiện nghi trong phòng"
          value={amenities}
          onChange={setAmenities}
          suggestions={["Điều hòa", "Nóng lạnh", "Tủ lạnh", "Máy giặt riêng", "Ban công", "Bàn học", "Smart TV"]}
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Lưu phòng" className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Tạo phòng
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function EditRoomModal({
  room,
  onClose,
  showToast,
}: {
  room: RoomRecord;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [basePrice, setBasePrice] = useState(room.basePrice);
  const [amenities, setAmenities] = useState<string[]>(room.amenities);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateRoom(room.id, { basePrice, amenities });
    showToast(`Đã cập nhật phòng ${room.code}.`);
    onClose();
  };

  return (
    <Modal title={`Chỉnh sửa Phòng ${room.code}`} onClose={onClose}>
      <form onSubmit={handleUpdate} className="p-5 text-xs grid gap-3">
        <label className="grid gap-1 font-semibold text-slate-700">
          Đơn giá thuê / tháng (VNĐ)
          <input
            type="number"
            step="50000"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono"
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value))}
          />
        </label>

        <TagInput
          label="Tiện nghi phòng"
          value={amenities}
          onChange={setAmenities}
          suggestions={["Điều hòa", "Nóng lạnh", "Tủ lạnh", "Ban công", "Bàn học"]}
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Lưu thay đổi" className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Cập nhật
          </Button>
        </div>
      </form>
    </Modal>
  );
}
