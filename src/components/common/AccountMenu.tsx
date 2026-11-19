import { useState } from "react";
import { Icon } from "./Icons";
import { Modal } from "./Modal";
import { Button } from "./UIElements";

export function AccountMenu({
  name,
  subtitle,
  initials,
  onLogout,
  showToast,
}: {
  name: string;
  subtitle: string;
  initials: string;
  onLogout: () => void;
  showToast: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  const handleChangePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) {
      showToast("Mật khẩu xác nhận không khớp.");
      return;
    }
    if (newPw.length < 6) {
      showToast("Mật khẩu mới phải từ 6 ký tự trở lên.");
      return;
    }
    setPwModal(false);
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    showToast("Đã cập nhật mật khẩu thành công.");
  };

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 rounded-sm p-1 hover:bg-slate-100 transition-colors"
        >
          <span className="grid size-8 place-items-center rounded-xs bg-brand-50 font-bold text-xs text-brand-700 border border-brand-200">
            {initials}
          </span>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-800 leading-tight">{name}</p>
            <p className="text-2xs text-slate-400">{subtitle}</p>
          </div>
          <Icon name="chevron" className="size-3 text-slate-400 rotate-90" />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-52 rounded-sm border border-slate-200 bg-white p-1 shadow-lg text-xs">
            <div className="p-2 border-b border-slate-100">
              <p className="font-bold text-slate-900">{name}</p>
              <p className="text-2xs text-slate-400 truncate">{subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setPwModal(true);
              }}
              className="flex w-full items-center gap-2 rounded-xs px-2.5 py-2 text-slate-700 hover:bg-slate-50"
            >
              <Icon name="contract" className="size-3.5 text-slate-400" />
              <span>Đổi mật khẩu</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2 rounded-xs px-2.5 py-2 text-red-600 hover:bg-red-50"
            >
              <Icon name="logout" className="size-3.5 text-red-500" />
              <span>Đăng xuất</span>
            </button>
          </div>
        )}
      </div>

      {pwModal && (
        <Modal
          title="Đổi mật khẩu tài khoản"
          description="Nhập mật khẩu hiện tại và thiết lập mật khẩu mới"
          onClose={() => setPwModal(false)}
        >
          <form onSubmit={handleChangePw} className="p-5 text-xs grid gap-3">
            <label className="grid gap-1 font-semibold text-slate-700">
              Mật khẩu hiện tại
              <input
                type="password"
                className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                required
              />
            </label>
            <label className="grid gap-1 font-semibold text-slate-700">
              Mật khẩu mới
              <input
                type="password"
                className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                required
              />
            </label>
            <label className="grid gap-1 font-semibold text-slate-700">
              Xác nhận mật khẩu mới
              <input
                type="password"
                className="h-9 rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                required
              />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
              <Button
                label="Hủy"
                className="h-9 px-4 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50"
                onClick={() => setPwModal(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                label="Lưu mật khẩu"
                className="h-9 px-4 rounded-sm bg-brand-600 text-white font-semibold hover:bg-brand-700"
              >
                Cập nhật
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
