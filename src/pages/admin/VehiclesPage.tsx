import { useState, useEffect } from "react";
import { Modal } from "../../components/common/Modal";
import { Button, PageHeader, Badge } from "../../components/common/UIElements";
import {
  mockStore,
  issueVehicleCard,
  rejectVehicle,
  approveVehicleChange,
} from "../../services/mockData";
import type { TenantVehicle } from "../../types";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function VehiclesPage({
  showToast = () => {},
}: {
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [tab, setTab] = useState<"list" | "requests">("list");
  const [issueTarget, setIssueTarget] = useState<TenantVehicle | null>(null);
  const [rejectTarget, setRejectTarget] = useState<TenantVehicle | null>(null);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const vehicles = snapshot.vehicles;
  const requests = snapshot.vehicleRequests;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Kiểm soát phương tiện"
        title="Quản lý Phương tiện & Cấp thẻ xe"
        description="Cấp phát thẻ vật lý, xử lý yêu cầu đổi xe giữ thẻ cũ (BR-10) và từ chối cấp thẻ có lý do rõ ràng"
      />

      <div className={`${card} p-3 flex gap-2`}>
        <button
          type="button"
          onClick={() => setTab("list")}
          className={`px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer ${
            tab === "list" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Danh sách phương tiện ({vehicles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("requests")}
          className={`px-3 py-1.5 rounded-xs text-xs font-semibold relative cursor-pointer ${
            tab === "requests" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Yêu cầu đổi xe
          {requests.filter((r) => r.status === "PENDING").length > 0 && (
            <span className="ml-1.5 rounded-full bg-red-600 text-white px-1.5 py-0.2 text-2xs font-bold">
              {requests.filter((r) => r.status === "PENDING").length}
            </span>
          )}
        </button>
      </div>

      {tab === "list" && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}>Mã xe</th>
                <th className={th}>Chủ xe (Người thuê)</th>
                <th className={th}>Phòng</th>
                <th className={th}>Biển số</th>
                <th className={th}>Hãng & Loại xe</th>
                <th className={th}>Mã thẻ vật lý</th>
                <th className={th}>Trạng thái</th>
                <th className={th}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className={`${td} font-mono text-2xs text-slate-400`}>{v.id}</td>
                  <td className={`${td} font-semibold text-slate-900`}>{v.tenantName}</td>
                  <td className={td}>Phòng {v.room}</td>
                  <td className={`${td} font-mono font-bold text-slate-900`}>{v.plate}</td>
                  <td className={td}>{v.brand} ({v.type})</td>
                  <td className={td}>
                    {v.cardCode ? (
                      <span className="font-mono font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-xs">
                        {v.cardCode}
                      </span>
                    ) : (
                      <span className="text-2xs text-slate-400 italic">Chưa cấp</span>
                    )}
                  </td>
                  <td className={td}>
                    <Badge
                      tone={
                        v.status === "ACTIVE"
                          ? "success"
                          : v.status === "PENDING"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {v.status === "ACTIVE"
                        ? "Đang dùng"
                        : v.status === "PENDING"
                        ? "Chờ cấp thẻ"
                        : v.status === "REVOKED"
                        ? "Đã thu hồi"
                        : "Từ chối"}
                    </Badge>
                  </td>
                  <td className={td}>
                    {v.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setIssueTarget(v)}
                          className="text-2xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                        >
                          Cấp thẻ
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectTarget(v)}
                          className="text-2xs text-red-600 hover:text-red-700 cursor-pointer"
                        >
                          Từ chối
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "requests" && (
        <div className={`${card} p-4 space-y-3`}>
          <h3 className="font-bold text-slate-900 text-xs">Danh sách yêu cầu đổi xe (Giữ nguyên mã thẻ cũ - BR-10)</h3>
          {requests.length === 0 ? (
            <p className="text-center text-slate-400 py-6 text-xs">Hiện không có yêu cầu đổi xe nào.</p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="rounded-sm border border-slate-200 p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{r.tenantName}</span>
                      <span className="text-2xs text-slate-400">P.{r.room}</span>
                      <Badge tone={r.status === "PENDING" ? "warning" : "success"}>{r.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Đổi từ: <strong className="font-mono">{r.oldPlate}</strong> → sang: <strong className="font-mono text-brand-700">{r.newVehicle.plate}</strong> ({r.newVehicle.brand} - {r.newVehicle.type})
                    </p>
                    <p className="text-2xs text-slate-500 mt-0.5">
                      Giữ mã thẻ cũ: <span className="font-mono font-bold text-slate-800">{r.cardCode}</span> · Lý do: {r.reason}
                    </p>
                  </div>

                  {r.status === "PENDING" && (
                    <Button
                      label="Duyệt đổi xe"
                      className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 shrink-0 cursor-pointer"
                      onClick={() => {
                        approveVehicleChange(r.id);
                        showToast(`Đã duyệt đổi xe cho ${r.tenantName}, thẻ ${r.cardCode} được giữ nguyên.`);
                      }}
                    >
                      Duyệt đổi xe
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {issueTarget && (
        <IssueCardModal
          vehicle={issueTarget}
          onClose={() => setIssueTarget(null)}
          showToast={showToast}
        />
      )}

      {rejectTarget && (
        <RejectVehicleModal
          vehicle={rejectTarget}
          onClose={() => setRejectTarget(null)}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function IssueCardModal({
  vehicle,
  onClose,
  showToast,
}: {
  vehicle: TenantVehicle;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [cardCode, setCardCode] = useState("TX-1049");

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    issueVehicleCard(vehicle.id, cardCode.trim());
    showToast(`Đã cấp thẻ xe ${cardCode} cho ${vehicle.tenantName}.`);
    onClose();
  };

  return (
    <Modal title="Cấp phát thẻ xe vật lý" onClose={onClose}>
      <form onSubmit={handleIssue} className="p-5 text-xs grid gap-3">
        <p className="text-slate-700">
          Chủ phương tiện: <strong>{vehicle.tenantName}</strong> (Phòng {vehicle.room})
        </p>
        <p className="text-slate-700">
          Phương tiện: <strong className="font-mono">{vehicle.plate}</strong> ({vehicle.brand})
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Mã thẻ xe vật lý *
          <input
            type="text"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono font-bold"
            value={cardCode}
            onChange={(e) => setCardCode(e.target.value)}
            required
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Cấp thẻ" className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Xác nhận cấp thẻ
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function RejectVehicleModal({
  vehicle,
  onClose,
  showToast,
}: {
  vehicle: TenantVehicle;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [reason, setReason] = useState("Khu vực hầm xe đã hết chỗ đậu cho loại xe này");

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    rejectVehicle(vehicle.id, reason);
    showToast(`Đã từ chối cấp thẻ xe cho ${vehicle.tenantName}.`);
    onClose();
  };

  return (
    <Modal title="Từ chối đăng ký phương tiện" onClose={onClose}>
      <form onSubmit={handleReject} className="p-5 text-xs grid gap-3">
        <p className="text-slate-700">
          Xe đăng ký: <strong>{vehicle.plate}</strong> ({vehicle.tenantName})
        </p>

        <label className="grid gap-1 font-semibold text-slate-700">
          Lý do từ chối *
          <textarea
            className="h-20 rounded-sm border border-slate-200 p-2.5 outline-none focus:border-brand-500 resize-none"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Từ chối" className="h-9 px-4 rounded-sm bg-red-600 text-white font-semibold hover:bg-red-700">
            Xác nhận từ chối
          </Button>
        </div>
      </form>
    </Modal>
  );
}
