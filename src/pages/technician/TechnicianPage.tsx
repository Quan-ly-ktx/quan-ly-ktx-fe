import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/routes';
import { Wrench, LogOut, CheckSquare } from 'lucide-react';

export default function TechnicianPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3">
            <div className="grid size-12 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Wrench className="size-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                <CheckSquare className="size-3.5" />
                Kỹ Thuật Viên (Technician)
              </div>
              <h1 className="mt-1 font-heading text-2xl font-bold text-slate-900">
                Cổng Kỹ Thuật & Vận Hành
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.AUTH.LOGIN)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <LogOut className="size-4" />
            Đăng xuất
          </button>
        </div>

        <div className="mt-6 rounded-xl bg-slate-50 border border-slate-100 p-5 text-sm text-slate-600">
          <p className="font-medium text-slate-800">
            Chào mừng bạn đến với Cổng Tiếp Nhận Nhiệm Vụ Sửa Chữa!
          </p>
          <p className="mt-1">
            Đăng nhập thành công từ tài khoản demo <span className="font-mono text-amber-600 font-semibold">technician@gmail.com</span>.
          </p>
        </div>
      </div>
    </div>
  );
}

