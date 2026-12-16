import { describe, it, expect, vi, beforeEach } from "vitest";
import { unwrapApiPayload, getApiBaseUrl } from "../services/api/client.ts";
import { env } from "../config/env.ts";
import {
  parseJwtPayload,
  isTokenExpired,
  getRoleFromToken,
} from "../services/api/tokens.ts";
import { authApi } from "../services/api/authApi.ts";
import { apiClient } from "../services/api/client.ts";

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  return `${encode({ alg: "HS384", typ: "JWT" })}.${encode(payload)}.sig`;
}

describe("Auth Flow — Tokens, Envelope Unwrapping & authApi", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("unwrapApiPayload unwraps SingleResponse envelope and preserves raw payloads", () => {
    const wrapped = { httpStatus: 200, message: "OK", data: { id: "u1" } };
    expect(unwrapApiPayload<{ id: string }>(wrapped)).toEqual({ id: "u1" });

    const raw = { accessToken: "abc" };
    expect(unwrapApiPayload(raw)).toEqual(raw);

    const arr = [{ id: 1 }];
    expect(unwrapApiPayload(arr)).toEqual(arr);
  });

  it("parseJwtPayload, isTokenExpired, and getRoleFromToken handle base64url JWTs", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = makeJwt({
      sub: "user-123",
      email: "manager@gmail.com",
      role: "MANAGER",
      exp: futureExp,
    });

    expect(parseJwtPayload(token)?.email).toBe("manager@gmail.com");
    expect(isTokenExpired(token)).toBe(false);
    expect(getRoleFromToken(token)).toBe("manager");

    const techToken = makeJwt({ role: "TECHNICIAN", exp: futureExp });
    expect(getRoleFromToken(techToken)).toBe("technician");

    const tenantToken = makeJwt({ role: "TENANT", exp: futureExp });
    expect(getRoleFromToken(tenantToken)).toBe("tenant");

    const expiredToken = makeJwt({ role: "MANAGER", exp: 1000 });
    expect(isTokenExpired(expiredToken)).toBe(true);
    expect(isTokenExpired("invalid.token")).toBe(true);
    expect(getRoleFromToken(null)).toBeNull();
  });

  it("authApi.login unwraps SingleResponse and synthesizes user from JWT when omitted", async () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const accessToken = makeJwt({
      sub: "c611084c-3f73-4198-9acf-334363cd3cc0",
      email: "manager@gmail.com",
      role: "MANAGER",
      exp: futureExp,
    });

    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        httpStatus: 200,
        message: "Đăng nhập thành công",
        data: {
          accessToken,
          refreshToken: "refresh-123",
          tokenType: "Bearer",
          expiresIn: 86400,
        },
      },
    } as never);

    const res = await authApi.login({
      identifier: "manager@gmail.com",
      password: "password123",
    });

    expect(postSpy).toHaveBeenCalledWith("/auth/login", {
      identifier: "manager@gmail.com",
      password: "password123",
    });
    expect(res.accessToken).toBe(accessToken);
    expect(res.refreshToken).toBe("refresh-123");
    expect(res.user).toMatchObject({
      id: "c611084c-3f73-4198-9acf-334363cd3cc0",
      email: "manager@gmail.com",
      role: "MANAGER",
    });
  });

  it("authApi.getProfile unwraps SingleResponse including staffProfile and tenantProfile", async () => {
    const getSpy = vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: {
        httpStatus: 200,
        message: "Lấy thông tin tài khoản thành công",
        data: {
          id: "u-tenant",
          email: "tenant@gmail.com",
          role: "TENANT",
          status: "ACTIVE",
          staffProfile: null,
          tenantProfile: {
            id: "t-1",
            tenantCode: "SV001",
            fullName: "Nguyen Van A",
            gender: "MALE",
            idCardNumber: "079203001187",
            phone: "0901234567",
            email: "tenant@gmail.com",
            permanentAddress: "TP.HCM",
          },
        },
      },
    } as never);

    const profile = await authApi.getProfile();
    expect(getSpy).toHaveBeenCalledWith("/users/me");
    expect(profile.role).toBe("TENANT");
    expect(profile.tenantProfile?.id).toBe("t-1");
  });

  it("authApi.refreshToken unwraps SingleResponse and derives user from new token", async () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const newToken = makeJwt({
      sub: "u-tech",
      email: "technician@gmail.com",
      role: "TECHNICIAN",
      exp: futureExp,
    });

    vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        httpStatus: 200,
        data: {
          accessToken: newToken,
          refreshToken: "new-refresh",
          tokenType: "Bearer",
          expiresIn: 86400,
        },
      },
    } as never);

    const res = await authApi.refreshToken("old-refresh");
    expect(res.accessToken).toBe(newToken);
    expect(res.refreshToken).toBe("new-refresh");
    expect(res.user.role).toBe("TECHNICIAN");
  });

  it("getApiBaseUrl respects BASE_URL/VITE_API_URL and env.USE_MOCK defaults to false", () => {
    expect(getApiBaseUrl()).toBe("/api/v1");
    vi.stubEnv("VITE_API_URL", "/dorm");
    expect(getApiBaseUrl()).toBe("/dorm/api/v1");
    vi.unstubAllEnvs();
    expect(env.USE_MOCK).toBe(false);
  });
});
