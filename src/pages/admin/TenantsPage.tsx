import { useState, useEffect } from "react";
import { Icon } from "../../components/common/Icons";
import { Button, Select, PageHeader, Badge } from "../../components/common/UIElements";
import { mockStore } from "../../services/mockData";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function TenantsPage({
  onOpenOnboard,
}: {
  onOpenOnboard?: () => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [search, setSearch] = useState("");
  const [filterGender, setFilterGender] = useState("Tất cả");

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const tenants = snapshot.tenants;
  const rooms = snapshot.rooms;

  const filtered = tenants.filter((t) => {
    if (filterGender !== "Tất cả" && t.gender !== filterGender) return false;
    if (
      search.trim() &&
      !t.name.toLowerCase().includes(search.toLowerCase()) &&
      !t.cccd.includes(search) &&
      !t.room.includes(search)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Cư dân KTX"
        title="Danh sách Người thuê"
        description={`Quản lý hồ sơ ${tenants.length} cư dân đang lưu trú trên ${rooms.length} phòng, CCCD, thông tin liên lạc và vị trí phòng giường`}
        actions={
          onOpenOnboard && (
            <Button
              label="Tiếp nhận hồ sơ"
              className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 cursor-pointer"
              onClick={onOpenOnboard}
            >
              + Tiếp nhận khách mới
            </Button>
          )
        }
      />

      <div className={`${card} p-3 flex flex-wrap items-center justify-between gap-3 text-xs`}>
        <div className="flex items-center gap-2 w-full sm:w-72">
          <div className="relative w-full">
            <Icon name="search" className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên, CCCD, số phòng..."
              className="h-8 w-full rounded-sm border border-slate-200 pl-8 pr-3 text-xs outline-none focus:border-brand-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Giới tính:</span>
          <Select
            label="Giới tính"
            value={filterGender}
            onChange={setFilterGender}
            options={["Tất cả", "Nam", "Nữ"]}
            className="w-28"
          />
        </div>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Mã & Họ tên</th>
              <th className={th}>Số CCCD</th>
              <th className={th}>Giới tính</th>
              <th className={th}>Phòng & Giường</th>
              <th className={th}>Liên hệ</th>
              <th className={th}>Trường / Cơ quan</th>
              <th className={th}>Thời hạn ở</th>
              <th className={th}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className={td}>
                  <p className="font-bold text-slate-900">{t.name}</p>
                  <p className="font-mono text-2xs text-slate-400">{t.id}</p>
                </td>
                <td className={`${td} font-mono text-xs text-slate-700`}>{t.cccd}</td>
                <td className={td}>
                  <Badge tone={t.gender === "Nam" ? "brand" : "danger"}>{t.gender}</Badge>
                </td>
                <td className={td}>
                  <span className="font-bold text-slate-800">P.{t.room}</span> · {t.bed}
                </td>
                <td className={td}>
                  <p className="text-xs text-slate-700">{t.phone}</p>
                  <p className="text-2xs text-slate-400">{t.email}</p>
                </td>
                <td className={td}>{t.school}</td>
                <td className={`${td} font-mono text-2xs text-slate-600`}>
                  {t.start} đến {t.end}
                </td>
                <td className={td}>
                  <Badge
                    tone={
                      t.status === "Đang thuê"
                        ? "success"
                        : t.status === "Sắp hết hạn"
                        ? "warning"
                        : "slate"
                    }
                  >
                    {t.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
