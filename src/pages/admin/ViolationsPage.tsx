import { useState, useEffect } from "react";
import { Modal } from "../../components/common/Modal";
import { Button, PageHeader } from "../../components/common/UIElements";
import { mockStore, money, createViolation } from "../../services/mockData";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function ViolationsPage({
  showToast = () => {},
}: {
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [violationModal, setViolationModal] = useState(false);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const violations = snapshot.violations;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Kỷ luật lưu trú"
        title="Biên bản Vi phạm nội quy"
        description="Lập biên bản ghi nhận vi phạm nội quy KTX, tiền phạt được cộng tự động vào hóa đơn kỳ sau (BR-15)"
        actions={
          <Button
            label="Lập biên bản"
            className="h-8 px-3 rounded-sm bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
            onClick={() => setViolationModal(true)}
          >
            + Lập biên bản vi phạm
          </Button>
        }
      />

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Mã biên bản</th>
              <th className={th}>Người vi phạm</th>
              <th className={th}>Phòng</th>
              <th className={th}>Lỗi vi phạm</th>
              <th className={th}>Mức phạt</th>
              <th className={th}>Kỳ ghi thu</th>
              <th className={th}>Ngày lập</th>
            </tr>
          </thead>
          <tbody>
            {violations.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <td className={`${td} font-mono font-bold text-slate-900`}>{v.id}</td>
                <td className={`${td} font-bold text-slate-900`}>{v.tenantName}</td>
                <td className={td}>Phòng {v.room}</td>
                <td className={td}>
                  <p className="font-semibold text-red-700">{v.ruleTitle}</p>
                  {v.notes && <p className="text-2xs text-slate-500">{v.notes}</p>}
                </td>
                <td className={`${td} font-mono font-bold text-red-600`}>
                  {money(v.penaltyAmount)}
                </td>
                <td className={`${td} font-mono text-2xs text-slate-700`}>
                  Kỳ {v.billedPeriod || "Tiếp theo"}
                </td>
                <td className={`${td} font-mono text-2xs text-slate-500`}>{v.issuedAt}</td>
              </tr>
            ))}
            {violations.length === 0 && (
              <tr>
                <td colSpan={7} className="p-4 text-center text-slate-400 text-xs">
                  Chưa có biên bản vi phạm nào được ghi nhận.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {violationModal && (
        <ViolationModal onClose={() => setViolationModal(false)} showToast={showToast} />
      )}
    </div>
  );
}

function ViolationModal({ onClose, showToast }: { onClose: () => void; showToast: (m: string) => void }) {
  const [tenantName, setTenantName] = useState("");
  const [room, setRoom] = useState("");
  const [ruleTitle, setRuleTitle] = useState("Gây ồn ào sau 23h00");
  const [penaltyAmount, setPenaltyAmount] = useState(150000);
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName.trim() || !room.trim()) {
      showToast("Vui lòng nhập tên người vi phạm và số phòng.");
      return;
    }
    createViolation({
      tenantId: "T-MANUAL",
      tenantName: tenantName.trim(),
      room: room.trim(),
      ruleCode: "R-MANUAL",
      ruleTitle,
      penaltyAmount,
      billedPeriod: "2026-03",
      notes,
    });
    showToast(`Đã lập biên bản vi phạm cho ${tenantName}, tiền phạt cộng vào hóa đơn.`);
    onClose();
  };

  return (
    <Modal title="Lập biên bản vi phạm nội quy KTX" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 font-semibold text-slate-700">
            Họ tên người thuê *
            <input
              type="text"
              placeholder="VD: Nguyễn Văn An"
              className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              required
            />
          </label>
          <label className="grid gap-1 font-semibold text-slate-700">
            Số phòng *
            <input
              type="text"
              placeholder="VD: 101"
              className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="grid gap-1 font-semibold text-slate-700">
          Quy định bị vi phạm
          <select
            value={ruleTitle}
            onChange={(e) => {
              setRuleTitle(e.target.value);
              if (e.target.value.includes("ồn")) setPenaltyAmount(150000);
              else if (e.target.value.includes("thuốc")) setPenaltyAmount(200000);
              else setPenaltyAmount(100000);
            }}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
          >
            <option value="Gây ồn ào sau 23h00">Gây ồn ào sau 23h00 (Phạt 150.000đ)</option>
            <option value="Hút thuốc không đúng nơi quy định">Hút thuốc trong phòng / hành lang (Phạt 200.000đ)</option>
            <option value="Để xe sai vị trí quy định">Để xe sai vị trí / cản trở lối đi (Phạt 100.000đ)</option>
            <option value="Vi phạm khác">Vi phạm nội quy khác</option>
          </select>
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Số tiền phạt (VNĐ)
          <input
            type="number"
            step="50000"
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono"
            value={penaltyAmount}
            onChange={(e) => setPenaltyAmount(Number(e.target.value))}
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Mô tả chi tiết sự việc
          <textarea
            placeholder="Ghi nhận hiện trường, số lần nhắc nhở..."
            className="h-20 rounded-sm border border-slate-200 p-2.5 outline-none focus:border-brand-500 resize-none"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Lập biên bản" className="h-9 px-4 rounded-sm bg-red-600 text-white font-semibold hover:bg-red-700">
            Xác nhận lập biên bản
          </Button>
        </div>
      </form>
    </Modal>
  );
}
