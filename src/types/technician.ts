import type { BackendUserStatus } from "./auth.ts";

export type TechnicianAccount = {
  name: string;
  user: string;
  active: boolean;
};

export type TechnicianProfile = {
  name: string;
  role: string;
  phone: string;
  email: string;
  certs: string[];
  shift: string;
};

export type TechnicianResponse = {
  id: string;
  userId?: string | null;
  username?: string | null;
  email?: string | null;
  phone: string;
  fullName: string;
  active: boolean;
  userStatus?: BackendUserStatus | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateTechnicianRequest = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

export type UpdateTechnicianRequest = {
  fullName: string;
  email: string;
  phone: string;
};

export type UpdateTechnicianStatusRequest = {
  active: boolean;
};

export type PageResponse<T> = {
  items: T[];
  content: T[];
  pageNumber?: number;
  pageSize?: number;
  page?: number;
  size?: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};
