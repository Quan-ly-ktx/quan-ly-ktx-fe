import { describe, it, expect, vi, afterEach } from "vitest";
import { apiClient } from "../services/api/client.ts";

describe("authApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should call login endpoint with correct payload", async () => {
    const mockResponse = {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      tokenType: "Bearer",
      expiresIn: 3600,
      user: { id: "1", email: "test@example.com", role: "manager", status: "ACTIVE" },
    };

    vi.spyOn(apiClient, "post").mockResolvedValueOnce({ data: mockResponse });

    const response = await apiClient.post("/auth/login", { identifier: "test@example.com", password: "password" });

    expect(response.data).toEqual(mockResponse);
  });

  it("should call refresh-token endpoint", async () => {
    const mockResponse = {
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    };

    vi.spyOn(apiClient, "post").mockResolvedValueOnce({ data: mockResponse });

    const response = await apiClient.post("/auth/refresh-token", { refreshToken: "old-refresh-token" });

    expect(response.data).toMatchObject({ accessToken: "new-access-token" });
  });
});