import { money } from "../../services/mockData";
import type { PersonalViolation } from "../../types";

export function ViolationsTabView({ violations }: { violations: PersonalViolation[] }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading text-lg font-bold text-slate-900">Biên bản Vi phạm Nội quy</h2>
        <p className="text-xs text-slate-500">
          Lịch sử các biên bản ghi nhận vi phạm nội quy KTX (tiền phạt được cộng tự động vào kỳ hóa đơn tiếp theo - BR-15)
        </p>
      </div>

      <div className="grid gap-3">
        {violations.map((v) => (
          <div key={v.id} className="rounded-sm border border-red-200 bg-white p-4 shadow-xs space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono text-2xs text-slate-400">
                  {v.id} · {v.issuedAt}
                </span>
                <h3 className="font-bold text-sm text-red-700 mt-0.5">{v.ruleTitle}</h3>
              </div>
              <span className="font-mono font-bold text-red-600 text-sm">
                {money(v.penaltyAmount)}
              </span>
            </div>
            {v.notes && <p className="text-xs text-slate-600">{v.notes}</p>}
            <p className="text-2xs text-slate-400 pt-1 border-t border-slate-100">
              Được ghi thu vào hóa đơn kỳ:{" "}
              <strong className="text-slate-700">{v.billedPeriod || "Kỳ kế tiếp"}</strong>
            </p>
          </div>
        ))}

        {violations.length === 0 && (
          <div className="rounded-sm border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
            Tuyệt vời! Bạn không có biên bản vi phạm nội quy nào.
          </div>
        )}
      </div>
    </div>
  );
}
