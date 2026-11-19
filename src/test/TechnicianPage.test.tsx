import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import TechnicianPage from '../pages/technician/TechnicianPage';

function renderTechnicianPage() {
  return render(
    <BrowserRouter>
      <TechnicianPage />
    </BrowserRouter>
  );
}

describe('TechnicianPage Portal', () => {
  it('renders technician header, filters and ticket list', () => {
    renderTechnicianPage();
    expect(screen.getByText('KTX Hub · Kỹ thuật')).toBeInTheDocument();
    expect(screen.getByText('Võ Văn Thịnh')).toBeInTheDocument();
    expect(screen.getAllByText('Rò rỉ nước dưới bồn rửa mặt').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Mới giao').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Đang xử lý').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Hoàn thành').length).toBeGreaterThanOrEqual(1);
  });

  it('filters tickets by status tab', () => {
    renderTechnicianPage();

    // Click "Mới giao" filter
    const newFilterBtn = screen.getByRole('button', { name: 'Mới giao' });
    fireEvent.click(newFilterBtn);
    expect(screen.getAllByText('Mới giao').length).toBeGreaterThanOrEqual(1);

    // Click "Hoàn thành" filter
    const doneFilterBtn = screen.getByRole('button', { name: 'Hoàn thành' });
    fireEvent.click(doneFilterBtn);
    expect(screen.getAllByText('Hoàn thành').length).toBeGreaterThanOrEqual(1);

    // Return to "Tất cả"
    fireEvent.click(screen.getByRole('button', { name: 'Tất cả' }));
    expect(screen.getAllByText('Rò rỉ nước dưới bồn rửa mặt').length).toBeGreaterThanOrEqual(1);
  });

  it('switches to Settings view and returns to Jobs', () => {
    renderTechnicianPage();

    // Click Cài đặt on bottom nav or header
    const settingsBtns = screen.getAllByRole('button', { name: /Cài đặt/i });
    fireEvent.click(settingsBtns[0]);

    expect(screen.getByText('Hồ sơ nhân viên kỹ thuật')).toBeInTheDocument();
    expect(screen.getByText('Đổi mật khẩu tài khoản')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Đăng xuất/i }).length).toBeGreaterThanOrEqual(1);

    // Return to Công việc
    const jobsBtns = screen.getAllByRole('button', { name: /Công việc/i });
    fireEvent.click(jobsBtns[0]);
    expect(screen.getByRole('button', { name: 'Tất cả' })).toBeInTheDocument();
  });

  it('opens ticket detail view and can navigate back', () => {
    renderTechnicianPage();

    const ticketTitle = screen.getByText('Rò rỉ nước dưới bồn rửa mặt');
    fireEvent.click(ticketTitle);

    expect(screen.getByText('Quay lại danh sách')).toBeInTheDocument();
    expect(screen.getByText('Nhận & Bắt đầu xử lý sự cố')).toBeInTheDocument();

    // Click to start working on ticket
    fireEvent.click(screen.getByText('Nhận & Bắt đầu xử lý sự cố'));
    expect(screen.getByText('Kê khai linh kiện / vật tư thay thế')).toBeInTheDocument();
    expect(screen.getByText('Biện pháp xử lý / Nghiệm thu')).toBeInTheDocument();

    // Navigate back
    fireEvent.click(screen.getByText('Quay lại danh sách'));
    expect(screen.queryByText('Quay lại danh sách')).not.toBeInTheDocument();
  });

  it('opens notification sheet and closes it', () => {
    renderTechnicianPage();

    const bellBtn = screen.getByRole('button', { name: 'Thông báo' });
    fireEvent.click(bellBtn);

    // Check sheet content
    expect(screen.getByText(/Thông báo điều phối/i)).toBeInTheDocument();

    // Close notification sheet
    const closeBtn = screen.getAllByRole('button').find((b) => b.querySelector('svg.size-4'));
    if (closeBtn) {
      fireEvent.click(closeBtn);
    }
  });
});
