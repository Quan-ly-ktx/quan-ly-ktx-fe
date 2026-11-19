import { getMockSnapshot, updateMockSnapshot, type MockStaff } from "./mock/mockStore.ts";
import { demoEmailAvailable } from "./mock/mockAuth.ts";
import type {
  TechnicianResponse,
  CreateTechnicianRequest,
  UpdateTechnicianRequest,
  PageResponse,
} from "../types/technician.ts";

export interface GetTechniciansParams {
  active?: boolean;
  search?: string;
  page?: number;
  size?: number;
}

export interface TechnicianService {
  getTechnicians(
    params?: GetTechniciansParams,
  ): Promise<PageResponse<TechnicianResponse> | TechnicianResponse[]>;
  createTechnician(req: CreateTechnicianRequest): Promise<TechnicianResponse>;
  getTechnician(id: string): Promise<TechnicianResponse>;
  updateTechnician(
    id: string,
    req: UpdateTechnicianRequest,
  ): Promise<TechnicianResponse>;
  toggleStatus(id: string, active: boolean): Promise<TechnicianResponse>;
}

// Mock Implementation
class MockTechnicianServiceImpl implements TechnicianService {
  private getTechs(): MockStaff[] {
    const state = getMockSnapshot();
    return state.staff.filter((staff) =>
      state.accounts.some(
        (account) => account.id === staff.userId && account.role === "technician",
      ),
    );
  }

  async getTechnicians(
    params?: GetTechniciansParams,
  ): Promise<PageResponse<TechnicianResponse> | TechnicianResponse[]> {
    let list = this.getTechs();

    if (params?.active !== undefined) {
      list = list.filter((t) => t.active === params.active);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (t) =>
          t.fullName.toLowerCase().includes(q) ||
          (t.email && t.email.toLowerCase().includes(q)) ||
          t.phone.includes(q),
      );
    }

    if (params?.page !== undefined && params?.size !== undefined) {
      const start = params.page * params.size;
      const content = list.slice(start, start + params.size);
      return {
        items: content,
        content,
        pageNumber: params.page,
        pageSize: params.size,
        totalElements: list.length,
        totalPages: Math.ceil(list.length / params.size),
        last: start + params.size >= list.length,
      };
    }

    return list;
  }

  async createTechnician(req: CreateTechnicianRequest): Promise<TechnicianResponse> {
    if (!demoEmailAvailable(req.email)) throw new Error("Email đã được sử dụng.");
    const id = crypto.randomUUID();
    const userId = crypto.randomUUID();
    const newTech: MockStaff = {
      id,
      userId,
      fullName: req.fullName,
      email: req.email,
      phone: req.phone,
      active: true,
      userStatus: "ACTIVE",
      createdAt: new Date().toISOString(),
      role: "technician",
    };
    updateMockSnapshot((state) => ({
      ...state,
      staff: [...state.staff, newTech],
      accounts: [
        ...state.accounts,
        {
          id: userId,
          staffId: id,
          identifier: req.email,
          email: req.email,
          name: req.fullName,
          password: req.password,
          role: "technician",
          status: "ACTIVE",
        },
      ],
    }));
    return newTech;
  }

  async getTechnician(id: string): Promise<TechnicianResponse> {
    const techs = this.getTechs();
    const found = techs.find((t) => t.id === id || t.email === id);
    if (!found) {
      throw new Error(`Technician with id ${id} not found`);
    }
    return found;
  }

  async updateTechnician(
    id: string,
    req: UpdateTechnicianRequest,
  ): Promise<TechnicianResponse> {
    const current = this.getTechs().find((t) => t.id === id || t.email === id);
    if (!current) throw new Error(`Technician with id ${id} not found`);
    if (!demoEmailAvailable(req.email ?? current.email ?? "", current.id))
      throw new Error("Email đã được sử dụng.");
    const updatedTech: MockStaff = {
      ...current,
      fullName: req.fullName ?? current.fullName,
      email: req.email ?? current.email,
      phone: req.phone ?? current.phone,
      updatedAt: new Date().toISOString(),
    };
    updateMockSnapshot((state) => ({
      ...state,
      staff: state.staff.map((item) => (item.id === current.id ? updatedTech : item)),
      accounts: state.accounts.map((account) =>
        account.id === current.userId
          ? {
              ...account,
              identifier: updatedTech.email ?? account.identifier,
              email: updatedTech.email ?? account.email,
              name: updatedTech.fullName,
            }
          : account,
      ),
    }));
    return updatedTech;
  }

  async toggleStatus(id: string, active: boolean): Promise<TechnicianResponse> {
    const current = this.getTechs().find((t) => t.id === id || t.email === id);
    if (!current) throw new Error(`Technician with id ${id} not found`);
    const updatedTech: MockStaff = {
      ...current,
      active,
      userStatus: active ? "ACTIVE" : "INACTIVE",
    };
    updateMockSnapshot((state) => ({
      ...state,
      staff: state.staff.map((item) => (item.id === current.id ? updatedTech : item)),
      accounts: state.accounts.map((account) =>
        account.id === current.userId
          ? { ...account, status: active ? "ACTIVE" : "INACTIVE" }
          : account,
      ),
    }));
    return updatedTech;
  }
}

export const mockTechnicianService: TechnicianService = new MockTechnicianServiceImpl();
export const technicianService: TechnicianService = mockTechnicianService;
