import { describe, it, expect, beforeEach } from 'vitest';
import {
  mockStore,
  isSlotAvailable,
  onboardTenant,
  renewContract,
  checkoutContract,
  confirmCashPayment,
  submitInvoiceProof,
  confirmInvoiceProof,
  calculateFinancialSummary,
  invoicesForTenant,
  archiveRoom,
  createRoom,
  updateBedStatus,
} from '../services/mockData';

describe('Dorm Service Domain Business Logic', () => {
  beforeEach(() => {
    localStorage.clear();
    // Re-initialize store with clean initial snapshot
    const initialRooms = [
      {
        id: 'r101',
        code: 'P101',
        block: 'Tòa A',
        floor: 1,
        gender: 'Nam' as const,
        roomType: 'Phòng 4 người' as const,
        capacity: 4,
        basePrice: 1500000,
        pricePerBed: 1500000,
        amenities: ['Điều hòa', 'Wifi'],
        status: 'active' as const,
        slots: [
          { id: 'G01', label: 'Giường 01', status: 'Đang ở' as const },
          { id: 'G02', label: 'Giường 02', status: 'Trống sẵn sàng' as const },
          { id: 'G03', label: 'Giường 03', status: 'Bảo trì' as const },
          { id: 'G04', label: 'Giường 04', status: 'Trống sẵn sàng' as const },
        ],
      },
    ];

    mockStore.mutate((draft) => {
      draft.rooms = initialRooms;
      draft.tenants = [
        {
          id: 'T001',
          name: 'Nguyễn Văn An',
          gender: 'Nam',
          cccd: '079203001234',
          phone: '0901234567',
          email: 'an.nguyen@example.com',
          school: 'ĐH Bách Khoa',
          room: 'P101',
          bed: 'G01',
          status: 'Đang ở',
          joinedDate: '2026-09-01',
        },
      ];
      draft.contracts = [
        {
          id: 'HD-2026-001',
          tenantId: 'T001',
          tenantName: 'Nguyễn Văn An',
          room: 'P101',
          bed: 'G01',
          startDate: '2026-09-01',
          endDate: '2027-02-28',
          rent: 1500000,
          deposit: 1500000,
          status: 'Hiệu lực',
          appendixes: [],
        },
      ];
      draft.invoices = [
        {
          id: 'HD-001',
          contractId: 'HD-2026-001',
          tenantId: 'T001',
          tenant: 'Nguyễn Văn An',
          tenantName: 'Nguyễn Văn An',
          room: 'P101',
          bed: 'G01',
          amount: 1850000,
          due: '2026-11-10',
          billingPeriod: '2026-11',
          status: 'Nợ',
          items: [
            { name: 'Tiền phòng kỳ 2026-11', amount: 1500000 },
            { name: 'Điện nước sinh hoạt khoán', amount: 250000 },
            { name: 'Dịch vụ & gửi xe', amount: 100000 },
          ],
        },
      ];
      draft.expenses = [
        {
          id: 'EXP-01',
          category: 'Internet & Mạng cáp quang',
          description: 'Cước VNPT gói doanh nghiệp',
          amount: 1200000,
          paidAt: '2026-11-05',
          period: '2026-11',
        },
      ];
      draft.tickets = [];
      draft.violations = [];
    });
  });

  it('checks if slot is available correctly', () => {
    const snap = mockStore.getSnapshot();
    const room = snap.rooms[0];

    expect(isSlotAvailable(room, 'G01')).toBe(false); // Đang ở
    expect(isSlotAvailable(room, 'G02')).toBe(true);  // Trống sẵn sàng
    expect(isSlotAvailable(room, 'G03')).toBe(false); // Bảo trì
    expect(isSlotAvailable(room, 'G99')).toBe(false); // Non-existent
  });

  it('rejects onboarding when room gender does not match', () => {
    expect(() =>
      onboardTenant({
        name: 'Trần Thị Mai',
        gender: 'Nữ',
        cccd: '079203009999',
        phone: '0988776655',
        email: 'mai@example.com',
        school: 'ĐH Kinh Tế',
        roomId: 'r101', // Room is 'Nam'
        bedId: 'G02',
        startDate: '2026-11-20',
        endDate: '2027-05-20',
        deposit: 1500000,
      })
    ).toThrowError(/dành cho Nam, không thể xếp người thuê Nữ/);
  });

  it('rejects onboarding when bed is not available', () => {
    expect(() =>
      onboardTenant({
        name: 'Lê Văn C',
        gender: 'Nam',
        cccd: '079203008888',
        phone: '0988112233',
        email: 'c@example.com',
        school: 'ĐH Sư Phạm',
        roomId: 'r101',
        bedId: 'G01', // Already occupied
        startDate: '2026-11-20',
        endDate: '2027-05-20',
        deposit: 1500000,
      })
    ).toThrowError(/Giường đã có người ở hoặc đang bảo trì/);
  });

  it('successfully onboards a new tenant, updates bed status, and creates initial invoice', () => {
    const result = {
      ...onboardTenant({
        name: 'Lê Văn C',
        gender: 'Nam',
        cccd: '079203008888',
        phone: '0988112233',
        email: 'c@example.com',
        school: 'ĐH Sư Phạm',
        roomId: 'r101',
        bedId: 'G02',
        startDate: '2026-11-20',
        endDate: '2027-05-20',
        deposit: 1500000,
      }),
    };

    expect(result.tenantId).toBeTruthy();
    expect(result.contractId).toBeTruthy();
    expect(result.invoiceId).toBeTruthy();

    const snap = mockStore.getSnapshot();
    const room = snap.rooms.find((r) => r.id === 'r101');
    const slotG02 = room?.slots.find((s) => s.id === 'G02');
    expect(slotG02?.status).toBe('Đang ở');

    const newTenant = snap.tenants.find((t) => t.id === result.tenantId);
    expect(newTenant?.name).toBe('Lê Văn C');
    expect(newTenant?.bed).toBe('G02');

    const newContract = snap.contracts.find((c) => c.id === result.contractId);
    expect(newContract?.rent).toBe(1500000);
    expect(newContract?.deposit).toBe(1500000);

    const newInvoice = snap.invoices.find((i) => i.id === result.invoiceId);
    expect(newInvoice?.amount).toBe(3000000); // Tiền cọc 1.5m + Tiền phòng tháng đầu 1.5m
  });

  it('renews a contract with an appendix and updates end date', () => {
    renewContract('HD-2026-001', '2027-08-31', 'Gia hạn thêm 6 tháng học hè');

    const snap = mockStore.getSnapshot();
    const contract = snap.contracts.find((c) => c.id === 'HD-2026-001');
    expect(contract?.endDate).toBe('2027-08-31');
    expect(contract?.appendixes?.length).toBe(1);
    expect(contract?.appendixes?.[0]?.note).toBe('Gia hạn thêm 6 tháng học hè');
  });

  it('checks out a contract with damage deduction, changes bed to Trống sẵn sàng', () => {
    checkoutContract('HD-2026-001', 200000, 'Hỏng chốt cửa tủ cá nhân');

    const snap = mockStore.getSnapshot();
    const contract = snap.contracts.find((c) => c.id === 'HD-2026-001');
    expect(contract?.status).toBe('Đã thanh lý');
    expect(contract?.settlement?.deductions).toBe(200000);
    expect(contract?.settlement?.refundAmount).toBe(1300000); // 1.5m - 200k

    const room = snap.rooms.find((r) => r.id === 'r101');
    const slotG01 = room?.slots.find((s) => s.id === 'G01');
    expect(slotG01?.status).toBe('Trống sẵn sàng');
  });

  it('confirms cash payment for an invoice with notes', () => {
    confirmCashPayment('HD-001', 'Quản lý Nguyễn An thu trực tiếp tại văn phòng tầng 1');

    const snap = mockStore.getSnapshot();
    const invoice = snap.invoices.find((i) => i.id === 'HD-001');
    expect(invoice?.status).toBe('Đã thu');
    expect(invoice?.paidAt).toBeTruthy();
    expect(invoice?.cashNote).toContain('Nguyễn An thu trực tiếp');
  });

  it('supports tenant submitting payment proof and admin approving proof', () => {
    submitInvoiceProof('HD-001', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...');

    let snap = mockStore.getSnapshot();
    let invoice = snap.invoices.find((i) => i.id === 'HD-001');
    expect(invoice?.status).toBe('Chờ xác nhận');
    expect(invoice?.paymentProofUrl).toBeTruthy();

    confirmInvoiceProof('HD-001');
    snap = mockStore.getSnapshot();
    invoice = snap.invoices.find((i) => i.id === 'HD-001');
    expect(invoice?.status).toBe('Đã thu');
    expect(invoice?.paidAt).toBeTruthy();
  });

  it('prevents archiving a room that still has active occupants', () => {
    expect(() => archiveRoom('r101')).toThrowError(/Không thể lưu trữ phòng đang có người ở/);
  });

  it('calculates financial summary correctly', () => {
    // Before collecting
    let summary = calculateFinancialSummary('2026-11');
    expect(summary.period).toBe('2026-11');
    expect(summary.debtRevenue).toBe(1850000);
    expect(summary.collectedRevenue).toBe(0);
    expect(summary.operatingExpenses).toBe(1200000);

    // After collecting
    confirmCashPayment('HD-001', 'Đã nhận tiền mặt');
    summary = calculateFinancialSummary('2026-11');
    expect(summary.collectedRevenue).toBe(1850000);
    expect(summary.debtRevenue).toBe(0);
    expect(summary.operatingExpenses).toBe(1200000);
    expect(summary.estimatedNetProfit).toBe(650000); // 1850000 - 1200000
  });

  it('filters tenant invoices correctly', () => {
    const snap = mockStore.getSnapshot();
    const list = invoicesForTenant(snap.invoices, 'T001', snap.contracts);
    expect(list.length).toBe(1);
    expect(list[0].id).toBe('HD-001');

    const emptyList = invoicesForTenant(snap.invoices, 'T999', snap.contracts);
    expect(emptyList.length).toBe(0);
  });

  it('creates and manages room lifecycle correctly', () => {
    createRoom({
      code: 'P202',
      block: 'Tòa B',
      floor: 2,
      gender: 'Nữ',
      roomType: 'Phòng 2 người',
      capacity: 2,
      basePrice: 2000000,
      pricePerBed: 2000000,
      amenities: ['Điều hòa', 'Bình nóng lạnh'],
    });

    const snap = mockStore.getSnapshot();
    const newRoom = snap.rooms.find((r) => r.code === 'P202');
    expect(newRoom).toBeTruthy();
    expect(newRoom?.slots.length).toBe(2);
    expect(newRoom?.slots[0].status).toBe('Trống sẵn sàng');

    // Update bed status to Bảo trì
    updateBedStatus(newRoom!.id, 'G01', 'Bảo trì');
    const updatedSnap = mockStore.getSnapshot();
    const bed1 = updatedSnap.rooms.find((r) => r.code === 'P202')?.slots[0];
    expect(bed1?.status).toBe('Bảo trì');
  });
});
