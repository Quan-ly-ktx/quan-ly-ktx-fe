import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Activity,
  Settings,
  User,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { ROUTES } from '../../utils/routes';
import ForgotPasswordModal from '../../components/auth/ForgotPasswordModal';

export default function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('admin@gmail.com');
  const [password, setPassword] = useState('password123');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const demoAccounts = [
    { role: 'manager', label: 'Quản lý', id: 'admin@gmail.com', pass: 'password123', badge: 'Admin' },
    { role: 'tenant', label: 'Người thuê', id: '079203001234', pass: 'password123', badge: 'CCCD' },
    { role: 'technician', label: 'Kỹ thuật viên', id: 'technician@gmail.com', pass: 'password123', badge: 'Kỹ thuật' },
  ];

  const handleQuickSelect = (acc: typeof demoAccounts[0]) => {
    setIdentifier(acc.id);
    setPassword(acc.pass);
    setError('');
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanId = identifier.trim().toLowerCase();

    if (!cleanId) {
      setError('Vui lòng nhập Email hoặc CCCD.');
      return;
    }

    if (!password) {
      setError('Vui lòng nhập mật khẩu.');
      return;
    }

    let targetRoute = '';
    if (cleanId === 'admin@gmail.com' || cleanId === 'manager@gmail.com') {
      targetRoute = ROUTES.ADMIN;
    } else if (cleanId === 'technician@gmail.com' || cleanId === 'thinh.vv@ktxhub.vn') {
      targetRoute = ROUTES.TECHNICIAN;
    } else if (cleanId === 'user@gmail.com' || /^\d{12}$/.test(cleanId) || cleanId.includes('tenant')) {
      targetRoute = ROUTES.USER;
    } else {
      setError('Tài khoản không hợp lệ. Vui lòng chọn một trong các tài khoản demo mẫu bên dưới.');
      return;
    }

    setError('');
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      navigate(targetRoute);
    }, 450);
  };

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Cột trái: Brand Showcase */}
      <section className="auth-showcase relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="relative z-10 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-sm bg-white/15 ring-1 ring-white/25">
            <Building2 className="size-6 text-white" />
          </div>
          <div>
            <div className="font-heading text-xl font-bold tracking-tight text-white">KTX Hub</div>
            <div className="text-xs font-mono text-blue-100 tracking-wide">
              Rental Property Management
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-sm border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
            <Activity className="size-4 text-emerald-300" />
            Hệ thống vận hành ổn định 99,8%
          </div>
          <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
            Quản lý nhà cho thuê thông minh, tinh gọn và minh bạch.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-blue-100 font-normal">
            Từ từng vị trí phòng, giường, hợp đồng tới đối soát tự động VietQR và điều phối bảo trì sự cố.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              ['180', 'Vị trí giường'],
              ['24/7', 'Đối soát VietQR'],
              ['100%', 'Hồ sơ minh bạch'],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-sm border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs"
              >
                <div className="font-mono text-2xl font-bold text-white">{value}</div>
                <div className="mt-1 text-xs text-blue-100">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-blue-200">
          <Settings className="size-4" />
          Nền tảng vận hành tập trung dành cho nhà cho thuê tư nhân
        </div>
      </section>

      {/* Cột phải: Form Đăng Nhập */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          {/* Logo hiển thị trên mobile/tablet */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid size-10 place-items-center rounded-sm bg-brand-500 text-white">
              <Building2 className="size-5" />
            </div>
            <div>
              <div className="font-heading text-lg font-bold text-slate-900">KTX Hub</div>
              <div className="text-2xs font-mono text-slate-500">Rental Property Management</div>
            </div>
          </div>

          <div className="mb-6">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-brand-600">
              CỔNG ĐĂNG NHẬP
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950">
              Chào mừng trở lại
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Đăng nhập để truy cập cổng quản trị hoặc cổng tiện ích người thuê.
            </p>
          </div>

          {error && (
            <div
              className="mb-4 flex gap-2.5 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-600"
              role="alert"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={submit}>
            {/* Input Identifier */}
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email hoặc CCCD (12 chữ số)
              </span>
              <span className="relative block">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  autoFocus
                  className="focus-ring h-10 w-full rounded-sm border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-500"
                  disabled={submitting}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="admin@gmail.com hoặc 079203001234"
                  type="text"
                  value={identifier}
                />
              </span>
            </label>

            {/* Input Password */}
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Mật khẩu</span>
              <span className="relative block">
                <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  className="focus-ring h-10 w-full rounded-sm border border-slate-200 bg-white pl-9 pr-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-500"
                  disabled={submitting}
                  onChange={(event) => setPassword(event.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-sm text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>

            {/* Checkbox Ghi nhớ & Quên mật khẩu */}
            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  checked={remember}
                  className="size-3.5 accent-brand-600 rounded-xs"
                  onChange={(event) => setRemember(event.target.checked)}
                  type="checkbox"
                />
                Ghi nhớ đăng nhập
              </label>
              <button
                type="button"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                onClick={() => setForgotOpen(true)}
              >
                Quên mật khẩu?
              </button>
            </div>

            {/* Submit button */}
            <button
              className="focus-ring flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-500 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-600 active:bg-brand-700 disabled:cursor-wait disabled:opacity-75"
              disabled={submitting}
              type="submit"
            >
              {submitting ? (
                <>
                  <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Đang xác thực...
                </>
              ) : (
                <>
                  Đăng nhập vào hệ thống
                  <ChevronRight className="size-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 rounded-sm border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between text-2xs font-bold uppercase tracking-wider text-slate-500">
              <span>Tài khoản demo mẫu (1-Click)</span>
              <span className="font-mono text-[10px] text-brand-600">pass: password123</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleQuickSelect(acc)}
                  className={`flex flex-col justify-between rounded-sm border p-2 text-left transition-colors cursor-pointer ${
                    identifier === acc.id
                      ? 'border-brand-500 bg-brand-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">{acc.label}</span>
                    <span
                      className={`rounded-xs px-1 text-[9px] font-bold uppercase ${
                        acc.role === 'manager'
                          ? 'bg-blue-100 text-blue-700'
                          : acc.role === 'technician'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {acc.badge}
                    </span>
                  </div>
                  <span className="mt-1 block truncate font-mono text-[10px] text-slate-500">
                    {acc.id}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Quên Mật Khẩu */}
      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} />
    </main>
  );
}
