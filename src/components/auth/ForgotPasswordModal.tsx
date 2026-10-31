import { useState } from 'react';
import Modal from '../common/Modal';
import { Mail, KeyRound, Lock, CheckCircle2 } from 'lucide-react';

export interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('admin@gmail.com');
  const [otp, setOtp] = useState('246810');
  const [newPassword, setNewPassword] = useState('NewPassword123!');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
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
    setIsSuccess(false);
    onClose();
  };

  const stepDescriptions: Record<number, string> = {
    1: 'Bước 1/3 · Xác minh tài khoản',
    2: 'Bước 2/3 · Nhập mã OTP',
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
                  Email đăng ký tài khoản
                </span>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    className="focus-ring h-12 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@ktxhub.vn"
                    autoFocus
                  />
                </div>
                <span className="mt-2 block text-xs text-slate-500">
                  Mã OTP 6 số sẽ được gửi đến email này để xác thực.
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
                      className="focus-ring h-14 w-full rounded-lg border border-slate-200 bg-white px-3 text-center font-mono text-xl tracking-[0.45em] text-slate-900 outline-none focus:border-brand-500"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="······"
                      autoFocus
                    />
                  </div>
                </label>
                <p className="mt-3 text-center text-xs text-slate-500">
                  Gửi lại mã sau <span className="font-mono font-medium text-brand-600">00:48</span>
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
                      className="focus-ring h-12 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nhập mật khẩu mới"
                      autoFocus
                    />
                  </div>
                </label>
                <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-3 text-xs leading-5 text-emerald-700 flex items-start gap-2">
                  <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>Mật khẩu đạt yêu cầu: chứa tối thiểu 6 ký tự, có chữ hoa, số và ký tự đặc biệt.</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="focus-ring mt-6 flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white shadow-brand transition-colors hover:bg-brand-700 active:bg-brand-800"
            >
              {step === 1 ? 'Gửi mã OTP' : step === 2 ? 'Xác minh mã' : 'Đặt lại mật khẩu'}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}

