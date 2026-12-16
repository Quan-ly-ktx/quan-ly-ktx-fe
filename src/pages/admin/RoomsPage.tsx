import { useState } from "react";
import { Button } from "../../components/common/Button.tsx";
import { Icon } from "../../components/common/Icon.tsx";
import { PageHeader } from "../../components/common/PageHeader.tsx";
import { Select } from "../../components/common/Select.tsx";
import { AddEditRoomModal } from "../../components/admin/AddEditRoomModal.tsx";
import { DeleteRoomModal } from "../../components/admin/DeleteRoomModal.tsx";
import { RoomDetailDrawer } from "../../components/admin/RoomDetailDrawer.tsx";
import { RoomMatrixView } from "../../components/admin/RoomMatrixView.tsx";
import { RoomTableView } from "../../components/admin/RoomTableView.tsx";
import type { RoomRecord, TenantRecord, BedStatus, ContractRecord } from "../../types/index.ts";
import {
  canDeleteRoom,
  canToggleBedMaintenance,
  getRoomOccupancy,
} from "../../utils/roomCalculations.ts";
import {
  useRoomMatrix,
  useRooms,
  useArchivedRooms,
  useCreateRoom,
  useUpdateRoom,
  useArchiveRoom,
  useRestoreRoom,
  useHardDeleteRoom,
  useUpdateBedStatus,
  useAmenities,
} from "../../services/api/roomService.ts";

export function RoomsPage({
  tenants,
  contracts: propsContracts,
  onQuickOnboard,
  showToast,
}: {
  tenants: TenantRecord[];
  contracts?: ContractRecord[];
  onQuickOnboard?: (roomCode: string, bedCode: string) => void;
  showToast: (message: string) => void;
}) {
  const contracts = propsContracts ?? [];
  const [roomTab, setRoomTab] = useState<"active" | "archived">("active");
  const [viewMode, setViewMode] = useState<"matrix" | "table">("matrix");
  const [floor, setFloor] = useState("Tất cả");
  const [gender, setGender] = useState("Tất cả");
  const [occupancyFilter, setOccupancyFilter] = useState("Tất cả sức chứa");
  const [typeFilter, setTypeFilter] = useState("Tất cả loại phòng");
  const [search, setSearch] = useState("");

  const [addEditOpen, setAddEditOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomRecord | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomRecord | null>(null);
  const [deleteRoom, setDeleteRoom] = useState<RoomRecord | null>(null);

  const { data: roomMatrix = [], refetch: refetchRoomMatrix } = useRoomMatrix({
    floor: floor === "Tất cả" ? undefined : Number(floor),
    genderPolicy: gender === "Tất cả" ? undefined : (gender as "Nam" | "Nữ"),
    search: search || undefined,
  });
  const { data: archivedRoomsData = [] } = useArchivedRooms();
  const { data: amenities = [] } = useAmenities();

  const createRoomMutation = useCreateRoom();
  const updateRoomMutation = useUpdateRoom(editingRoom?.id ?? "");
  const archiveRoomMutation = useArchiveRoom();
  const restoreRoomMutation = useRestoreRoom();
  const hardDeleteRoomMutation = useHardDeleteRoom();
  const updateBedStatusMutation = useUpdateBedStatus();

  const activeRooms = roomMatrix.filter((r) => !r.deletedAt);
  const archivedRooms = roomMatrix.filter((r) => Boolean(r.deletedAt)).concat(archivedRoomsData);

  const availableFloors = Array.from(
    new Set(activeRooms.map((r) => Number(r.floor))),
  ).sort((a, b) => a - b);

  const roomsWithOccupancy = activeRooms.map((room) => ({
    ...room,
    occupancy: getRoomOccupancy(room, tenants, contracts),
  }));

  const filteredRooms = roomsWithOccupancy.filter((item) => {
    if (floor !== "Tất cả" && Number(item.floor) !== Number(floor)) return false;
    if (gender !== "Tất cả" && item.gender !== gender) return false;
    if (typeFilter !== "Tất cả loại phòng" && item.type !== typeFilter) return false;
    if (occupancyFilter !== "Tất cả sức chứa") {
      if (
        occupancyFilter === "Còn giường trống" &&
        item.occupancy.available === 0
      )
        return false;
      if (
        occupancyFilter === "Đã kín chỗ" &&
        item.occupancy.available > 0
      )
        return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const codeMatch = item.code.toLowerCase().includes(q);
      const bedMatch = item.occupancy.beds.some(
        (b) =>
          b.bedCode.toLowerCase().includes(q) ||
          b.slotKey.toLowerCase().includes(q) ||
          b.tenant?.name.toLowerCase().includes(q),
      );
      const amenityMatch = item.amenities.some((a) =>
        a.name.toLowerCase().includes(q),
      );
      if (!codeMatch && !bedMatch && !amenityMatch) return false;
    }
    return true;
  });

  const selectedRoomWithOcc = selectedRoom
    ? roomsWithOccupancy.find((r) => r.id === selectedRoom.id) ?? null
    : null;

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setAddEditOpen(true);
  };

  const handleOpenEdit = (room: RoomRecord) => {
    setEditingRoom(room);
    setAddEditOpen(true);
  };

  const handleSaveRoom = async (savedRoom: RoomRecord, isEdit: boolean): Promise<boolean> => {
    const amenityPayload = (savedRoom.amenities ?? [])
      .map((item) => {
        const matched = amenities.find(
          (catalog) => catalog.name.trim().toLowerCase() === item.name.trim().toLowerCase(),
        );
        return matched ? { amenityId: matched.id, quantity: item.quantity } : null;
      })
      .filter((x): x is { amenityId: string; quantity: number } => x !== null);

    try {
      if (isEdit) {
        await updateRoomMutation.mutateAsync({
          roomNumber: savedRoom.code,
          genderPolicy: savedRoom.gender,
          basePrice: savedRoom.basePrice,
          amenities: amenityPayload,
        });
        showToast(`Đã cập nhật cấu hình phòng ${savedRoom.code}`);
      } else {
        await createRoomMutation.mutateAsync({
          roomNumber: savedRoom.code,
          floor: savedRoom.floor,
          roomType: savedRoom.type,
          genderPolicy: savedRoom.gender,
          basePrice: savedRoom.basePrice,
          amenities: amenityPayload,
        });
        showToast(
          `Đã tạo phòng ${savedRoom.code} và tự động sinh ${savedRoom.total} vị trí giường`,
        );
      }
      await refetchRoomMatrix();
      return true;
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      if (apiMsg) {
        showToast(apiMsg);
      } else if (err instanceof Error) {
        showToast(err.message);
      } else {
        showToast(isEdit ? "Cập nhật phòng thất bại" : "Tạo phòng thất bại");
      }
      return false;
    }
  };

  const handleConfirmArchive = async (roomToArchive: RoomRecord) => {
    if (!canDeleteRoom(roomToArchive.id, contracts) || getRoomOccupancy(roomToArchive, tenants, contracts).occupied > 0) {
      showToast("Phòng đang có khách ở nên không thể đưa vào lưu trữ");
      return;
    }
    try {
      await archiveRoomMutation.mutateAsync(roomToArchive.id);
      showToast(`Đã đưa phòng ${roomToArchive.code} vào lưu trữ`);
      setDeleteRoom(null);
      if (selectedRoom?.id === roomToArchive.id) {
        setSelectedRoom(null);
      }
      await refetchRoomMatrix();
    } catch (err: unknown) {
      if (err instanceof Error) {
        showToast(err.message);
      } else {
        showToast("Lưu trữ phòng thất bại");
      }
    }
  };

  const handleConfirmMistakenDelete = async (roomToDelete: RoomRecord) => {
    try {
      await hardDeleteRoomMutation.mutateAsync({ id: roomToDelete.id, type: "incorrect" });
      showToast(`Đã xóa vĩnh viễn phòng ${roomToDelete.code}. Mã phòng đã được giải phóng.`);
      setDeleteRoom(null);
      if (selectedRoom?.id === roomToDelete.id) setSelectedRoom(null);
      await refetchRoomMatrix();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xóa phòng thất bại");
    }
  };

  const handleRestoreRoom = async (roomToRestore: RoomRecord) => {
    try {
      await restoreRoomMutation.mutateAsync(roomToRestore.id);
      showToast(`Đã khôi phục phòng ${roomToRestore.code} vào sơ đồ hoạt động`);
      await refetchRoomMatrix();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Khôi phục phòng thất bại");
    }
  };

  const handleToggleBedMaintenance = async (
    room: RoomRecord,
    bedCode: string,
    newStatus: "AVAILABLE" | "MAINTENANCE",
  ) => {
    const currentBed = getRoomOccupancy(room, tenants, contracts).beds.find((bed) => bed.bedCode === bedCode);
    if (!currentBed || currentBed.status === "OCCUPIED" || currentBed.status === newStatus ||
        !room.bedOverrides?.[bedCode]?.id || !canToggleBedMaintenance(room.id, room.bedOverrides[bedCode].id, contracts)) {
      showToast("Chỉ có thể chuyển giường trống giữa sẵn sàng và bảo trì");
      return;
    }

    try {
      const bedId = room.bedOverrides?.[bedCode]?.id;
      if (!bedId) {
        showToast("Không có định danh giường để cập nhật; cần đồng bộ dữ liệu giường.");
        return;
      }
      const bedStatus = newStatus === "MAINTENANCE" ? "MAINTENANCE" : "AVAILABLE";
      await updateBedStatusMutation.mutateAsync({ id: bedId, status: bedStatus });
      showToast(
        newStatus === "MAINTENANCE"
          ? `Đã chuyển giường ${room.code}-${bedCode} sang trạng thái Bảo trì`
          : `Đã mở lại giường ${room.code}-${bedCode} sẵn sàng đón khách`,
      );
      await refetchRoomMatrix();
    } catch (err: unknown) {
      if (err instanceof Error) {
        showToast(err.message);
      } else {
        showToast("Cập nhật trạng thái giường thất bại");
      }
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Phân hệ Cơ sở & Phòng ở"
        title="Quản lý Phòng & Giường"
        description="Theo dõi trực quan sơ đồ ma trận phòng, quản lý danh mục và cấu hình tiện nghi theo thời gian thực."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-sm border border-slate-200 bg-slate-100 p-0.5">
              <Button
                className={`h-8.5 rounded-sm px-3 text-xs font-semibold ${roomTab === "active" ? "bg-white text-brand-700 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
                onClick={() => setRoomTab("active")}
              >
                Đang hoạt động ({activeRooms.length})
              </Button>
              <Button
                className={`h-8.5 rounded-sm px-3 text-xs font-semibold ${roomTab === "archived" ? "bg-white text-brand-700 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
                onClick={() => setRoomTab("archived")}
              >
                Đã lưu trữ ({archivedRooms.length})
              </Button>
            </div>
            <div className="flex rounded-sm border border-slate-200 bg-slate-100 p-0.5">
              <Button
                className={`flex h-8.5 items-center gap-1.5 rounded-sm px-3 text-xs font-semibold ${
                  viewMode === "matrix"
                    ? "bg-white text-brand-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setViewMode("matrix")}
              >
                <Icon name="grid" className="size-3.5" />
                Sơ đồ ma trận
              </Button>
              <Button
                className={`flex h-8.5 items-center gap-1.5 rounded-sm px-3 text-xs font-semibold ${
                  viewMode === "table"
                    ? "bg-white text-brand-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setViewMode("table")}
              >
                <Icon name="clipboard" className="size-3.5" />
                Danh mục bảng
              </Button>
            </div>

            <Button
              className="flex h-9 items-center gap-1.5 rounded-sm bg-brand-500 px-3.5 text-xs font-semibold text-white hover:bg-brand-600 active:translate-y-[1px]"
              onClick={handleOpenAdd}
            >
              <span className="text-sm leading-none">+</span> Thêm phòng mới
            </Button>
          </div>
        }
      />

      <section className="mb-5 rounded-sm border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1 rounded-sm bg-slate-100 p-0.5">
              <Button
                className={`h-8 rounded-sm px-2.5 text-xs font-semibold ${
                  floor === "Tất cả"
                    ? "bg-white text-brand-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                onClick={() => setFloor("Tất cả")}
              >
                Tất cả tầng
              </Button>
              {availableFloors.map((fl) => (
                <Button
                  className={`h-8 rounded-sm px-2.5 text-xs font-semibold ${
                    floor === String(fl)
                      ? "bg-white text-brand-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                  key={fl}
                  onClick={() => setFloor(String(fl))}
                >
                  Tầng {fl}
                </Button>
              ))}
            </div>

            <div className="flex rounded-sm bg-slate-100 p-0.5">
              {["Tất cả", "Nam", "Nữ"].map((item) => (
                <Button
                  className={`h-8 rounded-sm px-2.5 text-xs font-semibold ${
                    gender === item
                      ? "bg-white text-brand-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                  key={item}
                  onClick={() => setGender(item)}
                >
                  {item === "Tất cả" ? "Tất cả giới tính" : `Phòng ${item}`}
                </Button>
              ))}
            </div>

            <div className="w-40">
              <Select
                label=""
                value={occupancyFilter}
                options={[
                  "Tất cả sức chứa",
                  "Còn giường trống",
                  "Đã kín chỗ",
                ]}
                onChange={setOccupancyFilter}
              />
            </div>

            {viewMode === "table" && (
              <div className="w-36">
                <Select
                  label=""
                  value={typeFilter}
                  options={[
                    "Tất cả loại phòng",
                    "4 giường",
                    "6 giường",
                    "8 giường",
                  ]}
                  onChange={setTypeFilter}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-full sm:w-56">
              <Icon
                name="search"
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              />
              <input
                className="focus-ring h-8.5 w-full rounded-sm border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-brand-500 focus:bg-white"
                placeholder={
                  viewMode === "matrix"
                    ? "Tìm phòng, giường, người ở..."
                    : "Tìm số phòng, tiện nghi..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {viewMode === "matrix" && (
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-brand-500" /> Đang ở
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm border border-dashed border-slate-400 bg-white" />{" "}
                  Trống
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="flex size-3.5 items-center justify-center rounded-sm bg-warning-100 text-warning-700">
                    <Icon name="tools" className="size-2.5" />
                  </span>{" "}
                  Bảo trì
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
      {roomTab === "archived" ? (
        <section className="rounded-sm border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="font-heading text-base font-bold text-slate-950">
              Danh sách phòng trong kho lưu trữ
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Các phòng này đã ngừng hoạt động và được bảo toàn mã phòng, giường và lịch sử theo SRS FR-04. Bấm "Khôi phục" để đưa lại vào sơ đồ ma trận.
            </p>
          </div>
          {archivedRooms.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Chưa có phòng nào trong danh sách lưu trữ.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Mã phòng</th>
                    <th className="px-4 py-3">Vị trí</th>
                    <th className="px-4 py-3">Loại phòng</th>
                    <th className="px-4 py-3">Chính sách</th>
                    <th className="px-4 py-3">Thời điểm lưu trữ</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {archivedRooms.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900">{r.code}</td>
                      <td className="px-4 py-3.5 text-slate-600">Tầng {r.floor}</td>
                      <td className="px-4 py-3.5 text-slate-600">{r.type} ({r.total} giường)</td>
                      <td className="px-4 py-3.5 text-slate-600">Phòng {r.gender}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{r.deletedAt}</td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          className="h-8 rounded-sm bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-600 active:translate-y-[1px]"
                          onClick={() => void handleRestoreRoom(r)}
                        >
                          Khôi phục phòng
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <>
      {viewMode === "matrix" && (
        <RoomMatrixView
          filteredRooms={filteredRooms}
          availableFloors={availableFloors}
          floor={floor}
          onSelectRoom={setSelectedRoom}
          onQuickOnboard={onQuickOnboard}
        />
      )}

      {viewMode === "table" && (
        <RoomTableView
          filteredRooms={filteredRooms}
          activeRooms={activeRooms}
          tenants={tenants}
          contracts={contracts}
          onSelectRoom={setSelectedRoom}
          onEditRoom={handleOpenEdit}
          onDeleteRoom={setDeleteRoom}
        />
      )}
        </>
      )}
      <RoomDetailDrawer
        room={selectedRoomWithOcc}
        tenants={tenants}
        contracts={contracts}
        onClose={() => setSelectedRoom(null)}
        onEdit={handleOpenEdit}
        onArchive={setDeleteRoom}
        onQuickOnboard={onQuickOnboard}
        onToggleMaintenance={handleToggleBedMaintenance}
      />

      <AddEditRoomModal
        open={addEditOpen}
        onClose={() => setAddEditOpen(false)}
        editingRoom={editingRoom}
        tenants={tenants}
        activeRooms={activeRooms}
        availableFloors={availableFloors}
        contracts={contracts}
        onSave={handleSaveRoom}
        showToast={showToast}
      />

      {deleteRoom && (
        <DeleteRoomModal
          room={deleteRoom}
          hasHistory={contracts.some((c) => c.roomId === deleteRoom.id)}
          onClose={() => setDeleteRoom(null)}
          onConfirm={handleConfirmArchive}
          onDeleteMistaken={handleConfirmMistakenDelete}
        />
      )}
    </>
  );
}
