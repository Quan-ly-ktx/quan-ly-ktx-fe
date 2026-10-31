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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setError('Vui lòng nhập địa chỉ email.');
      return;
    }

    if (password !== 'password123') {
      setError('Mật khẩu không chính xác. Mật khẩu demo là: password123');
      return;
    }

    let targetRoute = '';
    if (trimmedEmail === 'admin@gmail.com') {
      targetRoute = ROUTES.ADMIN;
    } else if (trimmedEmail === 'user@gmail.com') {
      targetRoute = ROUTES.USER;
    } else if (trimmedEmail === 'technician@gmail.com') {
      targetRoute = ROUTES.TECHNICIAN;
    } else {
      setError(
        'Tài khoản Gmail không hợp lệ. Hãy dùng admin@gmail.com, user@gmail.com hoặc technician@gmail.com.'
      );
      return;
    }

    setError('');
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      navigate(targetRoute);
    }, 650);
  };

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Cột trái: Brand Showcase (chỉ hiện trên màn hình lớn) */}
      <section className="auth-showcase relative hidden overflow-hidden bg-brand-700 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="relative z-10 flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <Building2 className="size-6 text-white" />
          </div>
          <div>
            <div className="font-heading text-xl font-bold tracking-tight">KTX Hub</div>
            <div className="text-xs text-blue-100 font-medium tracking-wide">
              Rental Property Management
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
            <Activity className="size-4 text-emerald-400" />
            Vận hành ổn định 99,8%
          </div>
          <h1 className="font-heading text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Quản lý nhà cho thuê thông minh, minh bạch hơn.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-blue-100 font-normal">
            Từ từng vị trí thuê đến hợp đồng và sự cố, tất cả được kết nối trong một không gian vận
            hành duy nhất.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-blue-200">
          <Settings className="size-4" />
          Nền tảng vận hành dành cho nhà cho thuê tư nhân
        </div>
      </section>

      {/* Cột phải: Form Đăng Nhập */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          {/* Logo hiển thị trên mobile/tablet */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="grid size-11 place-items-center rounded-xl bg-brand-600 text-white">
              <Building2 className="size-5" />
            </div>
            <div className="font-heading text-lg font-bold text-slate-900">KTX Hub</div>
          </div>

          <div className="mb-8">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-600">
              CỔNG ĐĂNG NHẬP
            </div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-950">
              Chào mừng trở lại
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Đăng nhập để tiếp tục quản lý cơ sở cho thuê của bạn.
            </p>
          </div>

          {error && (
            <div
              className="mb-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
              role="alert"
            >
              <AlertCircle className="mt-0.5 size-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={submit}>
            {/* Input Email */}
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Tài khoản Gmail</span>
              <span className="relative block">
                <User className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                <input
                  autoFocus
                  className="focus-ring h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-brand-500"
                  disabled={submitting}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin/user/technician@gmail.com"
                  type="email"
                  value={email}
                />
              </span>
            </label>

            {/* Input Password */}
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Mật khẩu</span>
              <span className="relative block">
                <Lock className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                <input
                  className="focus-ring h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-12 text-sm text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-brand-500"
                  disabled={submitting}
                  onChange={(event) => setPassword(event.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </span>
            </label>

            {/* Checkbox Ghi nhớ & Quên mật khẩu */}
            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  checked={remember}
                  className="size-4 accent-brand-600 rounded"
                  onChange={(event) => setRemember(event.target.checked)}
                  type="checkbox"
                />
                Ghi nhớ đăng nhập
              </label>
              <button
                type="button"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                onClick={() => setForgotOpen(true)}
              >
                Quên mật khẩu?
              </button>
            </div>

            {/* Submit button */}
            <button
              className="focus-ring flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-bold text-white shadow-brand transition-colors hover:bg-brand-700 active:bg-brand-800 disabled:cursor-wait disabled:opacity-75"
              disabled={submitting}
              type="submit"
            >
              {submitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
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
        </div>
      </section>

      {/* Modal Quên Mật Khẩu */}
      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} />
    </main>
  );
}

