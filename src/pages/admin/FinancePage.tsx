import React, { useState, useEffect } from "react";
import { Icon } from "../../components/common/Icons";
import { Modal } from "../../components/common/Modal";
import { Button, PageHeader, Badge } from "../../components/common/UIElements";
import {
  mockStore,
  money,
  calculateFinancialSummary,
  createExpense,
  exportToCsv,
} from "../../services/mockData";
import type { FacilityExpense } from "../../types";

const card = "rounded-sm border border-slate-200 bg-white shadow-xs";
const th = "border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-2xs font-bold text-slate-500 uppercase tracking-wider";
const td = "border-b border-slate-100 px-4 py-3 text-xs text-slate-700";

export default function FinancePage({
  showToast = () => {},
}: {
  showToast?: (m: string) => void;
}) {
  const [snapshot, setSnapshot] = useState(mockStore.getSnapshot());
  const [period, setPeriod] = useState("2026-03");
  const [expenseModal, setExpenseModal] = useState(false);

  useEffect(() => {
    return mockStore.subscribe(() => setSnapshot(mockStore.getSnapshot()));
  }, []);

  const summary = calculateFinancialSummary(period);
  const currentExpenses = snapshot.expenses.filter((e) => e.period === period);

  const handleExportCsv = () => {
    const rows = [
      {
        "Kỳ báo cáo": period,
        "Tổng thu thực tế": summary.collectedRevenue,
        "Tổng chi phí sửa chữa": summary.repairExpenses,
        "Chi phí vận hành": summary.operatingExpenses,
        "Lợi nhuận ròng (ước tính)": summary.estimatedNetProfit,
      },
    ];
    exportToCsv(`bao-cao-tai-chinh-${period}.csv`, rows);
    showToast(`Đã xuất báo cáo tài chính kỳ ${period} ra file CSV.`);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Tài chính KTX"
        title="Báo cáo Thu - Chi & Lợi nhuận"
        description="Tổng hợp doanh thu tiền phòng, chi phí sửa chữa vật tư, chi phí vận hành (lương bảo vệ, tạp vụ) và ước tính lợi nhuận ròng"
        actions={
          <div className="flex items-center gap-2">
            <Button
              label="Xuất CSV"
              className="h-8 px-3 rounded-sm border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
              onClick={handleExportCsv}
            >
              <Icon name="download" className="size-3" />
              <span>Xuất CSV</span>
            </Button>
            <Button
              label="Thêm chi phí"
              className="h-8 px-3 rounded-sm bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 cursor-pointer"
              onClick={() => setExpenseModal(true)}
            >
              + Ghi nhận chi phí
            </Button>
          </div>
        }
      />

      {/* Period Selector */}
      <div className={`${card} p-3 flex items-center gap-3 text-xs`}>
        <span className="font-semibold text-slate-700">Chọn kỳ báo cáo:</span>
        <input
          type="month"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="h-8 rounded-sm border border-slate-200 px-2.5 font-mono text-xs outline-none focus:border-brand-500"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`${card} p-4.5 bg-emerald-50/30 border-emerald-200`}>
          <span className="text-2xs font-bold uppercase tracking-wider text-emerald-700">Tổng thu thực thu</span>
          <p className="mt-1 text-xl font-bold text-emerald-700 font-mono">{money(summary.collectedRevenue)}</p>
          <p className="mt-1 text-2xs text-slate-500">Phòng, điện nước, dịch vụ</p>
        </div>

        <div className={`${card} p-4.5 bg-red-50/30 border-red-200`}>
          <span className="text-2xs font-bold uppercase tracking-wider text-red-700">Tổng chi phí phát sinh</span>
          <p className="mt-1 text-xl font-bold text-red-700 font-mono">
            {money(summary.repairExpenses + summary.operatingExpenses)}
          </p>
          <div className="mt-1 flex justify-between text-2xs text-slate-500">
            <span>Sửa chữa: {money(summary.repairExpenses)}</span>
            <span>Vận hành: {money(summary.operatingExpenses)}</span>
          </div>
        </div>

        <div className={`${card} p-4.5 bg-brand-50/40 border-brand-200`}>
          <span className="text-2xs font-bold uppercase tracking-wider text-brand-700">Lợi nhuận ròng (ước tính)</span>
          <p className="mt-1 text-xl font-bold text-brand-700 font-mono">{money(summary.estimatedNetProfit)}</p>
          <p className="mt-1 text-2xs text-slate-500">Thu thực tế trừ chi phí</p>
        </div>
      </div>

      {/* Expenses Table */}
      <div className={`${card} p-4 space-y-3`}>
        <h3 className="font-bold text-slate-900 text-xs">Các khoản chi phí vận hành kỳ {period}</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}>Mã</th>
                <th className={th}>Danh mục</th>
                <th className={th}>Diễn giải</th>
                <th className={th}>Số tiền</th>
                <th className={th}>Người nhận</th>
                <th className={th}>Ngày chi</th>
              </tr>
            </thead>
            <tbody>
              {currentExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50">
                  <td className={`${td} font-mono text-2xs text-slate-400`}>{exp.id}</td>
                  <td className={td}>
                    <Badge tone="slate">{exp.category}</Badge>
                  </td>
                  <td className={`${td} font-medium text-slate-800`}>{exp.description}</td>
                  <td className={`${td} font-mono font-bold text-slate-900`}>{money(exp.amount)}</td>
                  <td className={td}>{exp.recipient}</td>
                  <td className={`${td} font-mono text-2xs text-slate-600`}>{exp.paidAt}</td>
                </tr>
              ))}
              {currentExpenses.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-slate-400 text-xs">
                    Chưa có khoản chi nào trong kỳ này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {expenseModal && (
        <ExpenseModal
          period={period}
          onClose={() => setExpenseModal(false)}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function ExpenseModal({
  period,
  onClose,
  showToast,
}: {
  period: string;
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [category, setCategory] = useState<FacilityExpense["category"]>("Lương nhân viên");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState(5000000);
  const [recipient, setRecipient] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !recipient.trim()) {
      showToast("Vui lòng điền đầy đủ mô tả và người nhận.");
      return;
    }
    createExpense({
      period,
      category,
      description: description.trim(),
      amount,
      recipient: recipient.trim(),
    });
    showToast("Đã ghi nhận khoản chi phí vận hành.");
    onClose();
  };

  return (
    <Modal title={`Ghi nhận khoản chi phí vận hành - Kỳ ${period}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs grid gap-3">
        <label className="grid gap-1 font-semibold text-slate-700">
          Danh mục chi
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
          >
            <option value="Lương nhân viên">Lương nhân viên (Bảo vệ, tạp vụ - ngoài hệ thống)</option>
            <option value="Sửa chữa lớn">Sửa chữa lớn tòa nhà</option>
            <option value="Tiện ích tòa nhà">Tiện ích tòa nhà (Internet, rác thải)</option>
            <option value="Khác">Khác</option>
          </select>
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Diễn giải chi tiết *
          <input
            type="text"
            placeholder="VD: Chi trả lương tổ bảo vệ ca đêm tháng 03"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Số tiền chi (VNĐ) *
          <input
            type="number"
            step="100000"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500 font-mono"
            required
          />
        </label>

        <label className="grid gap-1 font-semibold text-slate-700">
          Người / Đơn vị nhận tiền *
          <input
            type="text"
            placeholder="VD: Tổ bảo vệ tòa nhà"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
            required
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
          <Button label="Hủy" className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" label="Lưu khoản chi" className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Lưu khoản chi
          </Button>
        </div>
      </form>
    </Modal>
  );
}
