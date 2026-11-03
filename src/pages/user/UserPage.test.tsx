import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import UserPage from './UserPage';

function renderUserPage() {
  return render(
    <BrowserRouter>
      <UserPage />
    </BrowserRouter>
  );
}

describe('UserPage Portal', () => {
  it('renders default My Room tab with correct room code', () => {
    renderUserPage();
    expect(screen.getByText('Xin chào, Nam')).toBeInTheDocument();
    expect(screen.getByText('P.302')).toBeInTheDocument();
    expect(screen.getByText('HD-2026-0187')).toBeInTheDocument();
  });

  it('switches between tabs accurately', () => {
    renderUserPage();

    // Switch to Hóa đơn
    fireEvent.click(screen.getByRole('button', { name: /Hóa đơn/i }));
    expect(screen.getByText('Hóa đơn của tôi')).toBeInTheDocument();
    expect(screen.getByText('HD-2611-0187')).toBeInTheDocument();

    // Switch to Phương tiện
    fireEvent.click(screen.getByRole('button', { name: /Phương tiện/i }));
    expect(screen.getByText('Quản lý phương tiện cá nhân')).toBeInTheDocument();
    expect(screen.getByText('59-X3 789.12')).toBeInTheDocument();

    // Switch to Báo hỏng vật tư
    fireEvent.click(screen.getByRole('button', { name: /Báo hỏng vật tư/i }));
    expect(screen.getByRole('heading', { name: 'Báo hỏng vật tư' })).toBeInTheDocument();
    expect(screen.getByText('Phiếu của phòng')).toBeInTheDocument();
  });

  it('opens and closes Extend Contract modal', () => {
    renderUserPage();

    const extendBtn = screen.getByRole('button', { name: /Gửi yêu cầu gia hạn/i });
    fireEvent.click(extendBtn);

    expect(screen.getByText('Gia hạn cư trú')).toBeInTheDocument();
    expect(
      screen.getByText(/Gia hạn thêm 1 năm \(01\/09\/2027 – 01\/09\/2028\)/i)
    ).toBeInTheDocument();

    // Close modal
    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(screen.queryByText(/Gia hạn thêm 1 năm/i)).not.toBeInTheDocument();
  });
});
