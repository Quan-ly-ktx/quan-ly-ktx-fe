import { getApiBaseUrl } from "../services/api/client.ts";

export const env = {
  USE_MOCK:
    typeof import.meta !== "undefined" && import.meta.env
      ? import.meta.env.VITE_USE_MOCK === "true"
      : false,
  API_BASE_URL:
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
    getApiBaseUrl(),
};
