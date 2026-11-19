import { useState, useEffect } from "react";
import { PageHeader, Badge } from "../../components/common/UIElements";
import { Toast } from "../../components/common/Toast";
import { mockStore } from "../../services/mockData";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function TechniciansPage({
  showToast: externalShowToast,
}: {
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const handleToast = (msg: string) => {
    if (externalShowToast) {
      externalShowToast(msg);
    } else {
      setToastMessage(msg);
    }
  };

  const technicians = snapshot.technicians;

  return (
    <div className="space-y-4">
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}

      <PageHeader
        eyebrow="Nhân sự kỹ thuật"
        title="Quản lý Tài khoản Kỹ thuật viên"
        description="Đội ngũ thợ kỹ thuật vận hành, xử lý các sự cố điện nước, điều hòa và thiết bị cơ sở KTX"
      />

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Mã NV</th>
              <th className={th}>Họ và tên</th>
              <th className={th}>Email đăng nhập</th>
              <th className={th}>Số điện thoại</th>
              <th className={th}>Chuyên môn</th>
              <th className={th}>Phiếu đang phụ trách</th>
              <th className={th}>Trạng thái</th>
              <th className={th}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {technicians.map((tech) => (
              <tr key={tech.id} className="hover:bg-slate-50">
                <td className={`${td} font-mono text-2xs text-slate-400`}>{tech.id}</td>
                <td className={`${td} font-bold text-slate-900`}>{tech.fullName}</td>
                <td className={`${td} font-mono text-xs text-slate-700`}>{tech.email}</td>
                <td className={td}>{tech.phone}</td>
                <td className={td}>{tech.specialty}</td>
                <td className={`${td} font-bold text-slate-900`}>{tech.activeTickets} phiếu</td>
                <td className={td}>
                  <Badge tone={tech.status === "Đang trực" ? "success" : "slate"}>
                    {tech.status}
                  </Badge>
                </td>
                <td className={td}>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(tech.phone);
                      handleToast(`Đã sao chép SĐT ${tech.phone} của ${tech.fullName}`);
                    }}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                  >
                    Sao chép SĐT
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
