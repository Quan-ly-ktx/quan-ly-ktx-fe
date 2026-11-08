import type { Invoice } from '../components/admin/types';

// Chuẩn VietQR động Napas247: ảnh QR kèm sẵn số tiền và nội dung chuyển khoản
export const VIETQR_BIN = '970422'; // MB Bank
export const VIETQR_ACCOUNT = '09123456789';
export const VIETQR_ACCOUNT_NAME = 'BAN QUAN LY KTX TU NHAN';

export function buildVietQrUrl(invoice: Pick<Invoice, 'total' | 'paymentMemo'>): string {
  const params = new URLSearchParams({
    amount: String(invoice.total),
    addInfo: invoice.paymentMemo,
    accountName: VIETQR_ACCOUNT_NAME,
  });
  return `https://img.vietqr.io/image/${VIETQR_BIN}-${VIETQR_ACCOUNT}-compact2.png?${params.toString()}`;
}
