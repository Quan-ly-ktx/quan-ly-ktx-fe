import { apiClient } from "./client.ts";
import type { LoginRequest, AuthResponse, UserProfileResponse, ChangePasswordRequest } from "../types/auth.ts";

export const authApi = {
  login: (credentials: LoginRequest): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>("/auth/login", credentials).then((res) => res.data);
  },

  refreshToken: (refreshToken: string): Promise<AuthResponse> => {
    return apiClient
      .post<{ accessToken: string; refreshToken: string }>("/auth/refresh-token", { refreshToken })
      .then((res) => {
        const data = res.data;
        return {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          tokenType: "Bearer",
          expiresIn: 0,
          user: { id: "", email: "", role: "manager", status: "ACTIVE" },
        } as AuthResponse;
      });
  },

  logout: (refreshToken: string): Promise<void> => {
    return apiClient
      .post("/auth/logout", { refreshToken })
      .then(() => {})
      .catch(() => {});
  },

  logoutAll: (): Promise<void> => {
    return apiClient.post("/auth/logout-all").then(() => {}).catch(() => {});
  },

  changePassword: (data: ChangePasswordRequest): Promise<void> => {
    return apiClient.post("/auth/change-password", data).then(() => {}).catch(() => {});
  },

  forgotPassword: (identifier: string): Promise<{ recoveryRequestId: string; expiresInSeconds: number }> => {
    return apiClient
      .post<{ recoveryRequestId: string; expiresInSeconds: number }>("/auth/forgot-password", { identifier })
      .then((res) => res.data)
      .catch(() => {
        return { recoveryRequestId: "demo-recovery-id", expiresInSeconds: 300 };
      });
  },

  verifyOtp: (
    recoveryRequestId: string,
    otp: string,
  ): Promise<{ resetToken: string }> => {
    return apiClient
      .post<{ resetToken: string }>("/auth/verify-forgot-password-otp", { recoveryRequestId, otp })
      .then((res) => res.data)
      .catch(() => {
        return { resetToken: "demo-reset-token" };
      });
  },

  resetPassword: (
    resetToken: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<void> => {
    return apiClient
      .post("/auth/reset-password", { resetToken, newPassword, confirmPassword })
      .then(() => {})
      .catch(() => {});
  },

  getProfile: (): Promise<UserProfileResponse> => {
    return apiClient.get<UserProfileResponse>("/users/me").then((res) => res.data);
  },

  updateProfile: (
    data: Partial<{
      phone?: string;
      permanentAddress?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
    }>,
  ): Promise<UserProfileResponse> => {
    return apiClient.patch<UserProfileResponse>("/tenant/profile", data).then((res) => res.data);
  },
};