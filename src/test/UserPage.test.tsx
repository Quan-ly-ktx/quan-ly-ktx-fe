import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import UserPage from '../pages/user/UserPage';

function renderUserPage() {
  return render(
    <BrowserRouter>
      <UserPage />
    </BrowserRouter>
  );
}

describe('UserPage Portal', () => {
  it('renders default My Room tab with correct room code and tenant info', () => {
    renderUserPage();
    expect(screen.getAllByText(/Nguyễn Văn An/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Phòng 101 · G01/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Hợp đồng đang hiệu lực')).toBeInTheDocument();
    expect(screen.getByText('HD-2025-09-001')).toBeInTheDocument();
  });

  it('switches between tabs accurately', () => {
    renderUserPage();

    // Switch to Hóa đơn
    const invoiceBtns = screen.getAllByRole('button', { name: /Hóa đơn/i });
    fireEvent.click(invoiceBtns[0]);
    expect(screen.getByRole('heading', { name: 'Hóa đơn tiền phòng & Dịch vụ' })).toBeInTheDocument();

    // Switch to Phương tiện
    const vehicleBtns = screen.getAllByRole('button', { name: /Phương tiện/i });
    fireEvent.click(vehicleBtns[0]);
    expect(screen.getByRole('heading', { name: 'Phương tiện & Thẻ gửi xe' })).toBeInTheDocument();
    expect(screen.getByText('29B1-889.92')).toBeInTheDocument();

    // Switch to Báo hỏng vật tư
    const reportBtns = screen.getAllByRole('button', { name: /Báo hỏng vật tư/i });
    fireEvent.click(reportBtns[0]);
    expect(screen.getByRole('heading', { name: 'Báo hỏng trang thiết bị' })).toBeInTheDocument();
    expect(screen.getByText('+ Báo hỏng thiết bị')).toBeInTheDocument();

    // Switch to Vi phạm nội quy
    const violationBtns = screen.getAllByRole('button', { name: /Vi phạm nội quy/i });
    fireEvent.click(violationBtns[0]);
    expect(screen.getByRole('heading', { name: 'Biên bản Vi phạm Nội quy' })).toBeInTheDocument();
  });

  it('opens and closes Report Maintenance modal', () => {
    renderUserPage();

    // Switch to Báo hỏng vật tư tab
    const reportBtns = screen.getAllByRole('button', { name: /Báo hỏng vật tư/i });
    fireEvent.click(reportBtns[0]);

    // Open Modal via button
    const reportModalBtn = screen.getByRole('button', { name: /Gửi báo hỏng mới/i });
    fireEvent.click(reportModalBtn);

    expect(screen.getByPlaceholderText(/VD: Rò rỉ nước dưới bồn rửa mặt/i)).toBeInTheDocument();

    // Close Modal
    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(screen.queryByPlaceholderText(/VD: Rò rỉ nước dưới bồn rửa mặt/i)).not.toBeInTheDocument();
  });
});
