import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  incidentApi,
  type AdminIncidentQueryParams,
  type AssignIncidentRequest,
  type CompleteIncidentRequest,
  type CreateIncidentRequest,
  type IncidentTicket,
  type StartIncidentRequest,
  type TechnicianIncidentQueryParams,
  type TenantIncidentQueryParams,
} from "./incidentApi.ts";

export function useTenantIncidents(
  params?: TenantIncidentQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["tenant-incidents", params],
    queryFn: () => incidentApi.getTenantIncidents(params),
    enabled: options?.enabled ?? true,
  });
}

export function useTenantTicket(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["tenant-incident", id],
    queryFn: () => incidentApi.getTenantTicketById(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
}

export function useCreateTenantIncident() {
  const queryClient = useQueryClient();

  return useMutation<IncidentTicket, Error, CreateIncidentRequest>({
    mutationFn: (payload) => incidentApi.createTenantIncident(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["admin-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
    },
  });
}

export function useAdminIncidents(
  params?: AdminIncidentQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["admin-incidents", params],
    queryFn: () => incidentApi.getAdminIncidents(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminTicket(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["admin-incident", id],
    queryFn: () => incidentApi.getAdminTicketById(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
}

export function useAssignIncident(id: string) {
  const queryClient = useQueryClient();

  return useMutation<IncidentTicket, Error, AssignIncidentRequest>({
    mutationFn: (payload) => incidentApi.assignIncident(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["admin-incident", id] });
      queryClient.invalidateQueries({ queryKey: ["technician-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-incident", id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
    },
  });
}

export function useTechnicianIncidents(
  params?: TechnicianIncidentQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["technician-incidents", params],
    queryFn: () => incidentApi.getTechnicianIncidents(params),
    enabled: options?.enabled ?? true,
  });
}

export function useTechnicianTicket(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["technician-incident", id],
    queryFn: () => incidentApi.getTechnicianTicketById(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
}

export function useStartIncident(id: string) {
  const queryClient = useQueryClient();

  return useMutation<IncidentTicket, Error, StartIncidentRequest | undefined>({
    mutationFn: (payload) => incidentApi.startIncident(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technician-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["technician-incident", id] });
      queryClient.invalidateQueries({ queryKey: ["admin-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-incident", id] });
    },
  });
}

export function useCompleteIncident(id: string) {
  const queryClient = useQueryClient();

  return useMutation<IncidentTicket, Error, CompleteIncidentRequest>({
    mutationFn: (payload) => incidentApi.completeIncident(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technician-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["technician-incident", id] });
      queryClient.invalidateQueries({ queryKey: ["admin-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-incidents"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-incident", id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
    },
  });
}
