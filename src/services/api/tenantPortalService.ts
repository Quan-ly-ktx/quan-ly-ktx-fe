import { useQuery } from "@tanstack/react-query";
import { tenantPortalApi } from "./tenantPortalApi.ts";

export function useTenantRoomCard(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["tenant-room-card"],
    queryFn: () => tenantPortalApi.getRoomCard(),
    enabled: options?.enabled ?? true,
  });
}
