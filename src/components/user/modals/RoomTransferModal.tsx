import { useState } from 'react';
import Modal from '../../common/Modal';
import { Check } from 'lucide-react';

interface RoomOption {
  id: string;
  roomCode: string;
  floor: number;
  availableBeds: number;
  price: string;
}

const AVAILABLE_ROOMS: RoomOption[] = [
  {
    id: 'P303',
    roomCode: 'P.303',
    floor: 3,
    availableBeds: 2,
    price: '1.700.000 đ',
  },
  {
    id: 'P201',
    roomCode: 'P.201',
    floor: 2,
    availableBeds: 1,
    price: '1.400.000 đ',
  },
];

interface RoomTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (roomId: string) => void;
}

export default function RoomTransferModal({
  isOpen,
  onClose,
  onSubmit,
}: RoomTransferModalProps) {
  const [selectedRoom, setSelectedRoom] = useState<string>('P303');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(selectedRoom);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Yêu cầu chuyển phòng"
      description="Chỉ hiển thị các phòng Nam còn chỗ trống:"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-6 pt-5">
        <div className="space-y-3">
          {AVAILABLE_ROOMS.map((room) => {
            const isSelected = selectedRoom === room.id;
            return (
              <label
                key={room.id}
                onClick={() => setSelectedRoom(room.id)}
                className={`flex items-center gap-3 p-4 rounded-xl border text-sm cursor-pointer transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-blue-50/40 text-slate-900 ring-1 ring-brand-600'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div
                  className={`grid size-5 place-items-center rounded-full text-white ${
                    isSelected ? 'bg-brand-600' : 'border border-slate-300'
                  }`}
                >
                  {isSelected && <Check className="size-3.5 stroke-[3]" />}
                </div>
                <span className="font-medium text-slate-900">
                  {room.roomCode} · Tầng {room.floor} · còn {room.availableBeds} giường · {room.price}
                </span>
              </label>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-brand hover:bg-brand-700 transition-colors"
          >
            Gửi yêu cầu chuyển phòng
          </button>
        </div>
      </form>
    </Modal>
  );
}
