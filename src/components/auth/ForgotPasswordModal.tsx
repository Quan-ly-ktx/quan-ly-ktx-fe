import { useState } from 'react';
import Modal from '../common/Modal';
import { Mail, KeyRound, Lock, CheckCircle2 } from 'lucide-react';

export interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('admin@gmail.com');
  const [otp, setOtp] = useState('246810');
  const [newPassword, setNewPassword] = useState('NewPassword123!');
  const [confirmPassword, setConfirmPassword] = useState('NewPassword123!');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleNext = () => {
    setError('');
    if (step === 1) {
      const clean = identifier.trim();
      if (!clean) {
        setError('Vui lòng nhập Email hoặc CCCD 12 số.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!/^\d{6}$/.test(otp.trim())) {
        setError('Mã OTP gồm 6 chữ số (Mã demo: 246810).');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (newPassword.length < 6) {
        setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Xác nhận mật khẩu không trùng khớp.');
        return;
      }
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setStep(1);
        onClose();
      }, 1200);
    }
  };

  const handleClose = () => {
    setStep(1);
    setError('');
    setIsSuccess(false);
    onClose();
  };

  const stepDescriptions: Record<number, string> = {
    1: 'Bước 1/3 · Xác minh tài khoản bằng Email hoặc CCCD',
    2: 'Bước 2/3 · Nhập mã xác thực OTP (Demo: 246810)',
    3: 'Bước 3/3 · Tạo mật khẩu mới',
  };

  return (
    <Modal
      title="Khôi phục mật khẩu"
      description={stepDescriptions[step]}
      isOpen={isOpen}
      onClose={handleClose}
    >
      <div className="p-6">
        {/* Step indicator progress bars */}
        <div className="mb-6 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                s <= step ? 'bg-brand-600' : 'bg-slate-100'
              }`}
            />
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-600">
            {error}
          </div>
        )}

        {isSuccess ? (
          <div className="py-6 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-600 mb-3">
              <CheckCircle2 className="size-6" />
            </div>
            <h4 className="font-heading text-base font-bold text-slate-900">
              Đặt lại mật khẩu thành công!
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Bạn có thể sử dụng mật khẩu mới để đăng nhập ngay bây giờ.
            </p>
          </div>
        ) : (
          <>
            {step === 1 && (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Email hoặc số CCCD người thuê
                </span>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    className="focus-ring h-11 w-full rounded-sm border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-500"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@gmail.com hoặc 079203001234"
                    autoFocus
                  />
                </div>
                <span className="mt-2 block text-xs text-slate-500">
                  Mã OTP 6 số demo: <strong className="font-mono text-brand-600">246810</strong>
                </span>
              </label>
            )}

            {step === 2 && (
              <div>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Mã xác thực OTP
                  </span>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      inputMode="numeric"
                      maxLength={6}
                      className="focus-ring h-12 w-full rounded-sm border border-slate-200 bg-white px-3 text-center font-mono text-xl tracking-[0.45em] text-slate-900 outline-none focus:border-brand-500"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="······"
                      autoFocus
                    />
                  </div>
                </label>
                <p className="mt-3 text-center text-xs text-slate-500">
                  Mã demo: <strong className="font-mono text-brand-600">246810</strong> · Gửi lại sau <span className="font-mono font-medium text-brand-600">00:48</span>
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Mật khẩu mới
                  </span>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      className="focus-ring h-11 w-full rounded-sm border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nhập mật khẩu mới"
                      autoFocus
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Xác nhận mật khẩu mới
                  </span>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      className="focus-ring h-11 w-full rounded-sm border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                    />
                  </div>
                </label>
                <div className="rounded-sm bg-emerald-50 border border-emerald-100 p-3 text-xs leading-5 text-emerald-700 flex items-start gap-2">
                  <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>Mật khẩu đạt yêu cầu: chứa tối thiểu 6 ký tự, có chữ hoa, số và ký tự đặc biệt.</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="focus-ring mt-6 flex h-10 w-full cursor-pointer items-center justify-center rounded-sm bg-brand-500 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-600 active:bg-brand-700"
            >
              {step === 1 ? 'Gửi mã OTP' : step === 2 ? 'Xác minh mã' : 'Đặt lại mật khẩu'}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
