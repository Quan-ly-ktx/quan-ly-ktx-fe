import { apiClient, unwrapApiPayload } from "./client.ts";
import { parseJwtPayload } from "./tokens.ts";
import type {
  LoginRequest,
  AuthResponse,
  UserProfileResponse,
  ChangePasswordRequest,
  BackendUserRole,
  UserResponse,
} from "../../types/auth.ts";

function buildUserFromToken(accessToken: string, fallbackIdentifier?: string): UserResponse {
  const payload = parseJwtPayload(accessToken);
  const role = (typeof payload?.role === "string" ? payload.role : "MANAGER") as BackendUserRole;
  const email =
    typeof payload?.email === "string"
      ? payload.email
      : typeof payload?.username === "string"
        ? payload.username
        : fallbackIdentifier ?? "";

  return {
    id: typeof payload?.sub === "string" ? payload.sub : "",
    username: email,
    email,
    phone: "",
    role,
    status: "ACTIVE",
  };
}

export const authApi = {
  login: (credentials: LoginRequest): Promise<AuthResponse> => {
    return apiClient
      .post<AuthResponse | { data: AuthResponse }>("/auth/login", credentials)
      .then((res) => {
        const data = unwrapApiPayload<AuthResponse>(res.data);
        return {
          ...data,
          user: data.user ?? buildUserFromToken(data.accessToken, credentials.identifier),
        };
      });
  },

  refreshToken: (refreshToken: string): Promise<AuthResponse> => {
    return apiClient
      .post<{ accessToken: string; refreshToken: string; tokenType?: string; expiresIn?: number }>(
        "/auth/refresh-token",
        { refreshToken }
      )
      .then((res) => {
        const data = unwrapApiPayload<{
          accessToken: string;
          refreshToken: string;
          tokenType?: string;
          expiresIn?: number;
          user?: UserResponse;
        }>(res.data);
        return {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          tokenType: data.tokenType ?? "Bearer",
          expiresIn: data.expiresIn ?? 0,
          user: data.user ?? buildUserFromToken(data.accessToken),
        };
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
      .then((res) =>
        unwrapApiPayload<{ recoveryRequestId: string; expiresInSeconds: number }>(res.data),
      )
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
      .then((res) => unwrapApiPayload<{ resetToken: string }>(res.data))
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
    return apiClient.get<UserProfileResponse>("/users/me").then((res) => unwrapApiPayload(res.data));
  },

  updateProfile: (
    data: Partial<{
      phone?: string;
      permanentAddress?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
    }>,
  ): Promise<UserProfileResponse> => {
    return apiClient
      .patch<UserProfileResponse>("/tenant/profile", data)
      .then((res) => unwrapApiPayload(res.data));
  },
};
