import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./authApi.ts";
import { setTokens, clearTokens } from "./tokens.ts";
import type { LoginRequest, UserProfileResponse, ChangePasswordRequest } from "../types/auth.ts";
import { getRefreshToken } from "./tokens.ts";

// Export convenience functions for non-hook usage (e.g., in LoginPage)
export const forgotPassword = authApi.forgotPassword;
export const verifyOtp = authApi.verifyOtp;
export const resetPasswordFn = authApi.resetPassword;

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, Error, LoginRequest>({
    mutationFn: (credentials) => authApi.login(credentials),
    onSuccess: (data) => {
      setTokens(data.accessToken, data.refreshToken);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<void> => {
      const refreshToken = getRefreshToken();
      clearTokens();
      if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
      await authApi.logoutAll().catch(() => {});
      queryClient.clear();
      if (typeof window !== "undefined") {
        window.location.href = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/login`;
      }
    },
  });
}

export function useChangePassword() {
  return useMutation<void, Error, ChangePasswordRequest>({
    mutationFn: authApi.changePassword,
  });
}

export function useForgotPassword() {
  return useMutation<{ recoveryRequestId: string; expiresInSeconds: number }, Error, string>({
    mutationFn: authApi.forgotPassword,
  });
}

export function useVerifyOtp() {
  return useMutation<{ resetToken: string }, Error, { recoveryRequestId: string; otp: string }>({
    mutationFn: ({ recoveryRequestId, otp }) => authApi.verifyOtp(recoveryRequestId, otp),
  });
}

export function useResetPassword() {
  return useMutation<void, Error, { resetToken: string; newPassword: string; confirmPassword: string }>({
    mutationFn: ({ resetToken, newPassword, confirmPassword }) =>
      authApi.resetPassword(resetToken, newPassword, confirmPassword),
  });
}

export function useProfile(enabled = true) {
  return useQuery<UserProfileResponse, Error>({
    queryKey: ["profile"],
    queryFn: authApi.getProfile,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<UserProfileResponse, Error, Partial<UserProfileResponse>>({
    mutationFn: authApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

// Re-export AuthResponse for typing
import type { AuthResponse } from "../types/auth.ts";