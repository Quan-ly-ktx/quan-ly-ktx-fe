import type { BackendUserRole, Role } from "../../types/auth.ts";

const ACCESS_TOKEN_KEY = "ktx_access_token";
const REFRESH_TOKEN_KEY = "ktx_refresh_token";

export interface JwtPayload {
  sub?: string;
  email?: string;
  role?: BackendUserRole | string;
  exp?: number;
  [key: string]: unknown;
}

const backendRoleToFrontend: Record<string, Role> = {
  MANAGER: "manager",
  TECHNICIAN: "technician",
  TENANT: "tenant",
};

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function parseJwtPayload(token: string | null): JwtPayload | null {
  if (!token) return null;
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(padded)) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string | null): boolean {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return true;
  return Date.now() >= payload.exp * 1000;
}

export function getRoleFromToken(token: string | null): Role | null {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.role !== "string") return null;
  return backendRoleToFrontend[payload.role] ?? null;
}
