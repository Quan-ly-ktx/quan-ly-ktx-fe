import axios from "axios";
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { getAccessToken, getRefreshToken, setTokens, clearTokens, isTokenExpired } from "./tokens.ts";

export function unwrapApiPayload<T>(body: unknown): T {
  if (
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    "httpStatus" in body &&
    "data" in body
  ) {
    return (body as { data: T }).data;
  }
  return body as T;
}

function getLoginUrl(): string {
  const base =
    typeof import.meta !== "undefined" && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL.replace(/\/$/, "")
      : "";
  return `${base}/login`;
}

function redirectToLogin(): void {
  if (typeof window === "undefined") return;
  const loginUrl = getLoginUrl();
  if (window.location.pathname !== loginUrl) {
    window.location.href = loginUrl;
  }
}

export function getApiBaseUrl(): string {
  const env = typeof import.meta !== "undefined" ? import.meta.env : undefined;
  const rawPrefix =
    env?.VITE_API_URL !== undefined && env.VITE_API_URL !== ""
      ? env.VITE_API_URL
      : env?.BASE_URL && env.BASE_URL !== "/"
        ? env.BASE_URL
        : "";
  const prefix = rawPrefix.replace(/\/$/, "");
  return `${prefix}/api/v1`;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = getAccessToken();
    if (accessToken && !isTokenExpired(accessToken)) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    response.data = unwrapApiPayload(response.data);
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const requestUrl = originalRequest?.url || "";
    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/refresh-token") ||
      requestUrl.includes("/auth/forgot-password") ||
      requestUrl.includes("/auth/verify-forgot-password-otp") ||
      requestUrl.includes("/auth/reset-password");

    if (error.response?.status === 401 && originalRequest && !isAuthRequest && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        isRefreshing = false;
        clearTokens();
        redirectToLogin();
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(
          `${getApiBaseUrl()}/auth/refresh-token`,
          { refreshToken },
          { baseURL: "" }
        );
        const tokens = unwrapApiPayload<{ accessToken: string; refreshToken: string }>(response.data);
        setTokens(tokens.accessToken, tokens.refreshToken);
        processQueue(null, tokens.accessToken);
        originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const serverData = error.response?.data as
      | {
          message?: unknown;
          items?: Record<string, string | string[]>;
          errors?: Record<string, string | string[]>;
        }
      | undefined;
    if (serverData) {
      let fieldErr: string | undefined;
      const errMap = serverData.items ?? serverData.errors;
      if (errMap && typeof errMap === "object") {
        for (const val of Object.values(errMap)) {
          if (typeof val === "string" && val.trim()) {
            fieldErr = val;
            break;
          }
          if (Array.isArray(val) && typeof val[0] === "string" && val[0].trim()) {
            fieldErr = val[0];
            break;
          }
        }
      }
      if (fieldErr) {
        error.message = fieldErr;
      } else if (typeof serverData.message === "string" && serverData.message.trim()) {
        error.message = serverData.message;
      }
    }

    return Promise.reject(error);
  }
);

export function unwrapSingle<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    (payload as { data?: unknown }).data !== undefined
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export function unwrapList<T>(payload: unknown): T[] {
  const inner = unwrapSingle<unknown>(payload);
  if (Array.isArray(inner)) return inner as T[];
  if (inner && typeof inner === "object") {
    if ("items" in inner && Array.isArray((inner as { items?: unknown }).items)) {
      return (inner as { items: T[] }).items;
    }
    if ("content" in inner && Array.isArray((inner as { content?: unknown }).content)) {
      return (inner as { content: T[] }).content;
    }
  }
  return [];
}

export { apiClient };
