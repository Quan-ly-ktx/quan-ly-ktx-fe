import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/UIElements";

export function ChangePasswordModal({
  onClose,
  showToast,
}: {
  onClose: () => void;
  showToast: (m: string) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast("Mật khẩu mới tối thiểu 6 ký tự.");
      return;
    }
    showToast("Đã đổi mật khẩu thành công.");
    onClose();
  };

  return (
    <Modal title="Đổi mật khẩu" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 text-xs space-y-3">
        <input
          type="password"
          placeholder="Mật khẩu hiện tại"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
        />
        <input
          type="password"
          placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="h-9 w-full rounded-sm border border-slate-200 px-3 outline-none focus:border-brand-500"
        />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            label="Hủy"
            className="h-8 px-3 rounded-sm border border-slate-200 cursor-pointer"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            label="Lưu"
            className="h-8 px-4 rounded-sm bg-brand-600 text-white font-semibold cursor-pointer hover:bg-brand-700"
          >
            Lưu
          </Button>
        </div>
      </form>
    </Modal>
  );
}
