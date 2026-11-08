import { render, screen, fireEvent, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import AdminPage from './AdminPage';

function renderAdminPage() {
  return render(
    <BrowserRouter>
      <AdminPage />
    </BrowserRouter>
  );
}

// Nút điều hướng trong sidebar desktop rail (aside) — tránh trùng với mobile drawer
function clickDesktopNav(label: RegExp) {
  const aside = document.querySelector('aside');
  expect(aside).not.toBeNull();
  fireEvent.click(within(aside as HTMLElement).getByRole('button', { name: label }));
}

describe('AdminPage Portal', () => {
  it('renders dashboard tab by default with KPI cards', () => {
    renderAdminPage();
    expect(screen.getByText('Bảng điều khiển tổng quan')).toBeInTheDocument();
    expect(screen.getByText('Tổng sức chứa')).toBeInTheDocument();
    expect(screen.getByText(/\/\d+ giường/)).toBeInTheDocument();
    expect(screen.getByText('Doanh thu tháng 10/2026')).toBeInTheDocument();
    expect(screen.getByText('Nợ phí quá hạn')).toBeInTheDocument();
    expect(screen.getByText('Sự cố đang chờ')).toBeInTheDocument();
    expect(screen.getByText('Tỷ lệ lấp đầy theo tầng')).toBeInTheDocument();
    expect(screen.getByText('Doanh thu theo kỳ')).toBeInTheDocument();
    expect(screen.getByText('Hoạt động gần đây')).toBeInTheDocument();
  });

  it('shows admin identity and role badge in header', () => {
    renderAdminPage();
    expect(screen.getAllByText('Trần Quản Lý').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Quản Trị Viên').length).toBeGreaterThan(0);
  });

  it('switches to Rooms tab and filters rooms by status', () => {
    renderAdminPage();
    clickDesktopNav(/Phòng & Giường/i);
    expect(screen.getByText('Quản lý danh mục phòng')).toBeInTheDocument();
    expect(screen.getByText('P.101')).toBeInTheDocument();
    expect(screen.getByText('P.302')).toBeInTheDocument();

    // Filter by "Trống"
    fireEvent.change(screen.getByLabelText('Trạng thái'), { target: { value: 'available' } });
    expect(screen.getByText('P.203')).toBeInTheDocument();
    expect(screen.queryByText('P.101')).not.toBeInTheDocument();
  });

  it('opens add room modal and validates duplicate room code', () => {
    renderAdminPage();
    clickDesktopNav(/Phòng & Giường/i);
    fireEvent.click(screen.getByRole('button', { name: /Thêm phòng mới/i }));

    expect(screen.getByRole('heading', { name: 'Thêm phòng mới' })).toBeInTheDocument();

    // Nhập mã phòng đã tồn tại
    fireEvent.change(screen.getByLabelText('Số phòng'), { target: { value: 'P.101' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tạo phòng' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/đã tồn tại/i);

    // Nhập mã hợp lệ mới
    fireEvent.change(screen.getByLabelText('Số phòng'), { target: { value: 'P.305' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tạo phòng' }));
    expect(screen.getByText('P.305')).toBeInTheDocument();
  });

  it('switches to Students tab and searches by MSSV', () => {
    renderAdminPage();
    clickDesktopNav(/Sinh viên/i);
    expect(screen.getByText('Quản lý hồ sơ sinh viên nội trú')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Tìm MSSV/i);
    fireEvent.change(searchInput, { target: { value: '2021045' } });
    expect(screen.getByText('Trần Thị Thảo')).toBeInTheDocument();
    expect(screen.queryByText('Nguyễn Văn Nam')).not.toBeInTheDocument();
  });

  it('opens student profile modal when clicking view button', () => {
    renderAdminPage();
    clickDesktopNav(/Sinh viên/i);
    fireEvent.click(screen.getByRole('button', { name: /Xem hồ sơ Nguyễn Văn Nam/i }));
    expect(screen.getByRole('heading', { name: /Hồ sơ: Nguyễn Văn Nam/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Thông tin cá nhân/i })).toBeInTheDocument();
    // Chuyển tab hợp đồng
    fireEvent.click(screen.getByRole('button', { name: /Hợp đồng & Cọc/i }));
    expect(screen.getByText('Hợp đồng hiện tại')).toBeInTheDocument();
  });

  it('extends an expiring contract from Contracts tab', () => {
    renderAdminPage();
    clickDesktopNav(/Hợp đồng/i);
    expect(screen.getByText('Quản lý vòng đời hợp đồng')).toBeInTheDocument();

    const extendButtons = screen.getAllByRole('button', { name: /Duyệt gia hạn/i });
    expect(extendButtons.length).toBeGreaterThan(0);
    fireEvent.click(extendButtons[0]);
    expect(screen.getByRole('status')).toHaveTextContent(/Đã gia hạn hợp đồng/i);
  });

  it('marks an overdue invoice as paid from Invoices tab', () => {
    renderAdminPage();
    clickDesktopNav(/Hóa đơn/i);
    expect(screen.getByText(/Quản lý hóa đơn thu tiền/i)).toBeInTheDocument();

    const markPaidButtons = screen.getAllByRole('button', { name: 'Gạch nợ' });
    fireEvent.click(markPaidButtons[0]);
    expect(screen.getByRole('status')).toHaveTextContent(/Đã gạch nợ thành công/i);
  });

  it('opens invoice detail modal with VietQR when clicking QR button', () => {
    renderAdminPage();
    clickDesktopNav(/Hóa đơn/i);
    fireEvent.click(screen.getByRole('button', { name: /Xem hóa đơn INV-2610-001/i }));
    expect(screen.getByRole('heading', { name: 'Hóa đơn INV-2610-001' })).toBeInTheDocument();
    expect(screen.getByText(/Thông tin thanh toán chuyển khoản/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Mã VietQR thanh toán hóa đơn INV-2610-001/i)).toBeInTheDocument();
  });

  it('dispatches a maintenance ticket from Maintenance tab', () => {
    renderAdminPage();
    clickDesktopNav(/Sự cố/i);
    expect(screen.getByText('Điều phối sự cố & bảo trì')).toBeInTheDocument();

    // Chọn kỹ thuật viên trực tiếp từ dropdown trong hàng TK-102
    const techSelect = screen.getByLabelText('Chọn kỹ thuật viên cho TK-102');
    fireEvent.change(techSelect, { target: { value: 'Lâm Quốc Huy' } });
    expect(screen.getByRole('status')).toHaveTextContent(/Đã giao việc TK-102/i);
  });

  it('updates maintenance ticket status to completed via Nghiệm thu', () => {
    renderAdminPage();
    clickDesktopNav(/Sự cố/i);
    // Lọc chỉ "Đang sửa" để tìm nút Nghiệm thu của TK-103
    fireEvent.change(screen.getByLabelText('Trạng thái'), { target: { value: 'in_progress' } });
    fireEvent.click(screen.getByRole('button', { name: /Nghiệm thu/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/chuyển trạng thái/i);
  });

  it('opens mobile sidebar drawer and navigates', () => {
    renderAdminPage();
    fireEvent.click(screen.getByRole('button', { name: 'Mở menu điều hướng' }));
    // Desktop aside vẫn render trong DOM (ẩn bằng CSS) nên chọn bản "Menu Quản Trị" nằm NGOÀI aside
    const drawerTitle = screen
      .getAllByText('Menu Quản Trị')
      .find((el) => el.closest('aside') === null) as HTMLElement;
    expect(drawerTitle).toBeTruthy();
    const drawer = drawerTitle.parentElement!.parentElement as HTMLElement;
    fireEvent.click(within(drawer).getByRole('button', { name: /Sinh viên/i }));
    expect(screen.getByText('Quản lý hồ sơ sinh viên nội trú')).toBeInTheDocument();
  });
});
