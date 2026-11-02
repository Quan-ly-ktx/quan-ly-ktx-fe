import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import TechnicianPage from './TechnicianPage';

function renderTechnicianPage() {
  return render(
    <BrowserRouter>
      <TechnicianPage />
    </BrowserRouter>
  );
}

describe('TechnicianPage Portal', () => {
  it('renders technician header, KPIs and ticket list', () => {
    renderTechnicianPage();
    expect(screen.getByText('Công việc hôm nay')).toBeInTheDocument();
    expect(screen.getByText('Khóa tủ cá nhân bị kẹt')).toBeInTheDocument();
    expect(screen.getByText('Rò rỉ nước dưới bồn rửa')).toBeInTheDocument();
    expect(screen.getAllByText('Mới giao').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Đang xử lý').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Hoàn thành').length).toBeGreaterThanOrEqual(1);
  });

  it('accepts a new ticket into in_progress', () => {
    renderTechnicianPage();
    const acceptBtn = screen.getByRole('button', { name: /Nhận việc/i });
    expect(acceptBtn).toBeInTheDocument();

    fireEvent.click(acceptBtn);

    // Toast or status change
    expect(
      screen.getByText(/Đã tiếp nhận công việc! Trạng thái chuyển sang Đang xử lý/i)
    ).toBeInTheDocument();
  });

  it('filters tickets by search query', () => {
    renderTechnicianPage();
    const searchInput = screen.getByPlaceholderText(/Tìm công việc, phòng, giường.../i);

    fireEvent.change(searchInput, { target: { value: 'bồn rửa' } });
    expect(screen.getByText('Rò rỉ nước dưới bồn rửa')).toBeInTheDocument();
    expect(screen.queryByText('Khóa tủ cá nhân bị kẹt')).not.toBeInTheDocument();

    // Clear filter
    fireEvent.click(screen.getByText('Xóa lọc'));
    expect(screen.getByText('Khóa tủ cá nhân bị kẹt')).toBeInTheDocument();
  });

  it('switches to Settings view and returns to Jobs', () => {
    renderTechnicianPage();

    // Click Cài đặt
    const settingsBtns = screen.getAllByRole('button', { name: /Cài đặt/i });
    fireEvent.click(settingsBtns[0]);

    expect(screen.getByText('Thông tin cá nhân')).toBeInTheDocument();
    expect(screen.getByText('Đổi mật khẩu')).toBeInTheDocument();
    expect(screen.getByText('Đăng xuất')).toBeInTheDocument();

    // Return to Công việc
    const jobsBtns = screen.getAllByRole('button', { name: /Công việc/i });
    fireEvent.click(jobsBtns[0]);
    expect(screen.getByText('Công việc hôm nay')).toBeInTheDocument();
  });

  it('opens ticket detail view and shows resolution form', () => {
    renderTechnicianPage();

    const ticketTitle = screen.getByText('Rò rỉ nước dưới bồn rửa');
    fireEvent.click(ticketTitle);

    expect(screen.getByText('Chi tiết công việc')).toBeInTheDocument();
    expect(screen.getByText('Kết quả xử lý')).toBeInTheDocument();
    expect(screen.getByText('Thêm vật tư')).toBeInTheDocument();
  });

  it('opens notification sheet and marks all as read', () => {
    renderTechnicianPage();

    const bellBtns = screen.getAllByRole('button', { name: /Thông báo/i });
    fireEvent.click(bellBtns[0]);

    // Check sheet content
    expect(screen.getByRole('heading', { name: 'Thông báo' })).toBeInTheDocument();
    expect(screen.getByText('Việc khẩn cấp mới được giao')).toBeInTheDocument();
    expect(screen.getByText('Đánh dấu tất cả đã đọc')).toBeInTheDocument();

    // Click mark all as read
    fireEvent.click(screen.getByText('Đánh dấu tất cả đã đọc'));
    expect(screen.getByText(/Đã đánh dấu tất cả thông báo là đã đọc/i)).toBeInTheDocument();
  });
});
