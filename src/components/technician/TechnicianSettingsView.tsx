import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  User,
  KeyRound,
  LogOut,
  Check,
  CheckCircle2,
} from 'lucide-react';
import type { TechnicianProfile } from './types';

interface TechnicianSettingsViewProps {
  profile: TechnicianProfile;
  onUpdateProfile: (updated: TechnicianProfile) => void;
  onLogout: () => void;
}

type SubScreen = 'main' | 'profile' | 'password';

export default function TechnicianSettingsView({
  profile,
  onUpdateProfile,
  onLogout,
}: TechnicianSettingsViewProps) {
  const [subScreen, setSubScreen] = useState<SubScreen>('main');

  // Edit Profile Form State
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [specialty, setSpecialty] = useState(profile.specialty);
  const [profileSaved, setProfileSaved] = useState(false);

  // Change Password Form State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name,
      phone,
      specialty,
    });
    setProfileSaved(true);
    setTimeout(() => {
      setProfileSaved(false);
      setSubScreen('main');
    }, 1000);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword !== confirmPassword) return;

    setPasswordSuccess(true);
    setTimeout(() => {
      setPasswordSuccess(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSubScreen('main');
    }, 1200);
  };

  // Password rules
  const ruleMinLength = newPassword.length >= 8;
  const ruleDifferentOld = newPassword.length > 0 && newPassword !== oldPassword;
  const ruleMatches = confirmPassword.length > 0 && newPassword === confirmPassword;

  // 1. SUB-SCREEN: THÔNG TIN CÁ NHÂN (Image 7)
  if (subScreen === 'profile') {
    return (
      <div className="space-y-5 pb-20 md:pb-8 max-w-xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 py-2 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setSubScreen('main')}
            aria-label="Quay lại"
            className="grid size-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft className="size-6" />
          </button>
          <h1 className="font-heading text-base font-bold text-slate-900">
            Thông tin cá nhân
          </h1>
        </div>

        {profileSaved && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            <span>Đã lưu thông tin cá nhân!</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Họ và tên
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-brand-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Số điện thoại
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-brand-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email đăng nhập
            </label>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 cursor-not-allowed font-medium"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Email do quản lý cấp, không thể tự đổi.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Chuyên môn
            </label>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-brand-500 font-medium"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors"
            >
              <Check className="size-4 stroke-[3]" />
              <span>Lưu thay đổi</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // 2. SUB-SCREEN: ĐỔI MẬT KHẨU (Image 8)
  if (subScreen === 'password') {
    return (
      <div className="space-y-5 pb-20 md:pb-8 max-w-xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 py-2 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setSubScreen('main')}
            aria-label="Quay lại"
            className="grid size-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft className="size-6" />
          </button>
          <h1 className="font-heading text-base font-bold text-slate-900">
            Đổi mật khẩu
          </h1>
        </div>

        <p className="text-xs text-slate-500">
          Dùng mật khẩu mạnh, không trùng với mật khẩu cũ.
        </p>

        {passwordSuccess && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            <span>Cập nhật mật khẩu thành công!</span>
          </div>
        )}

        <form onSubmit={handleSavePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mật khẩu cũ
            </label>
            <div className="relative">
              <input
                type={showOld ? 'text' : 'password'}
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-14 text-xs outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                {showOld ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-14 text-xs outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                {showNew ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-14 text-xs outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                {showConfirm ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
          </div>

          {/* Validation Checklist Box */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className={`size-2.5 rounded-full ${
                  ruleMinLength ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
              <span className={ruleMinLength ? 'text-slate-800 font-medium' : 'text-slate-500'}>
                Tối thiểu 8 ký tự
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`size-2.5 rounded-full ${
                  ruleDifferentOld ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
              <span className={ruleDifferentOld ? 'text-slate-800 font-medium' : 'text-slate-500'}>
                Khác mật khẩu cũ
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`size-2.5 rounded-full ${
                  ruleMatches ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
              <span className={ruleMatches ? 'text-slate-800 font-medium' : 'text-slate-500'}>
                Xác nhận trùng khớp
              </span>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={!ruleMinLength || !ruleMatches}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-700 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Cập nhật mật khẩu</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // 3. MAIN SETTINGS SCREEN (Image 6)
  return (
    <div className="space-y-4 pb-20 md:pb-8 max-w-xl mx-auto">
      {/* Blue Header Section on Mobile */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-5 text-white shadow-xs md:hidden">
        <h1 className="font-heading text-xl font-extrabold tracking-tight">Cài đặt</h1>
      </div>

      <div className="hidden md:block">
        <h1 className="font-heading text-2xl font-bold text-slate-900">Cài đặt tài khoản</h1>
        <p className="text-xs text-slate-500 mt-1">Quản lý hồ sơ kỹ thuật viên và mật khẩu bảo mật</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex items-center gap-4">
        <div className="grid size-14 place-items-center rounded-full bg-blue-100 font-bold text-brand-700 text-lg shadow-2xs">
          {profile.avatar}
        </div>
        <div className="min-w-0">
          <div className="font-heading text-base font-bold text-slate-900 truncate">
            {profile.name}
          </div>
          <div className="text-xs text-slate-500 font-medium truncate">
            {profile.email}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
            {profile.specialty}
          </div>
        </div>
      </div>

      {/* Menu Options */}
      <div className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setSubScreen('profile')}
          className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-600">
              <User className="size-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Thông tin cá nhân</div>
              <div className="text-[11px] text-slate-400">Họ tên, số điện thoại, chuyên môn</div>
            </div>
          </div>
          <ChevronRight className="size-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => setSubScreen('password')}
          className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-600">
              <KeyRound className="size-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Đổi mật khẩu</div>
              <div className="text-[11px] text-slate-400">Cập nhật mật khẩu đăng nhập</div>
            </div>
          </div>
          <ChevronRight className="size-4 text-slate-400" />
        </button>
      </div>

      {/* Logout Button */}
      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50/70 py-3.5 text-xs font-bold text-red-600 hover:bg-red-100/70 transition-colors"
      >
        <LogOut className="size-4" />
        <span>Đăng xuất</span>
      </button>

      {/* Footer Branding */}
      <div className="pt-4 text-center text-[11px] text-slate-400">
        KTX Hub · Ứng dụng kỹ thuật viên
      </div>
    </div>
  );
}
