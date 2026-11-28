// API services
export * from "./api/client.ts";
export * from "./api/tokens.ts";
export * from "./api/queryClient.ts";
export * from "./api/authApi.ts";
export * from "./api/authService.ts";
export * from "./api/userApi.ts";
export * from "./api/userService.ts";
export * from "./api/vehicleApi.ts";
export * from "./api/vehicleService.ts";
export * from "./api/roomApi.ts";
export * from "./api/roomService.ts";

// Legacy types (kept for compatibility - can be removed after full migration)
export type { DormService } from "./dormService.ts";
export type { TechnicianService } from "./technicianService.ts";