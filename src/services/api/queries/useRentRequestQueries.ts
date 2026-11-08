import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectService } from "@/services/project/projectService";
import { rentRequestService } from "@/services/rentRequest/rentRequestService";
import {
  CreateProjectPayload,
  Project,
  RentalRequestCreatePayload,
  RentalRequestItemPayload,
  RentRequest,
} from "@/types/rentRequest";

export const RENTER_KEYS = {
  projects: ["projects"] as const,
  requests: ["rentRequests"] as const,
  request: (id: number | string) => ["rentRequests", "detail", String(id)] as const,
};

// ---------- Queries ----------

export const useMyProjects = () =>
  useQuery<Project[]>({ queryKey: RENTER_KEYS.projects, queryFn: projectService.getList, staleTime: 60_000 });

export const useMyRentRequests = () =>
  useQuery<RentRequest[]>({ queryKey: RENTER_KEYS.requests, queryFn: rentRequestService.getList, staleTime: 30_000 });

export const useRentRequestDetail = (id?: string) =>
  useQuery<RentRequest>({
    queryKey: RENTER_KEYS.request(id || ""),
    queryFn: () => rentRequestService.getDetail(id as string),
    enabled: Boolean(id),
  });

// ---------- Mutations ----------

const useRefresh = () => {
  const qc = useQueryClient();
  return (updated?: RentRequest) => {
    if (updated?.id) qc.setQueryData(RENTER_KEYS.request(updated.id), updated);
    qc.invalidateQueries({ queryKey: RENTER_KEYS.requests });
    // A request can create a project inline.
    qc.invalidateQueries({ queryKey: RENTER_KEYS.projects });
  };
};

export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => projectService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: RENTER_KEYS.projects }),
  });
};

export const useCreateRentRequest = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (payload: RentalRequestCreatePayload) => rentRequestService.create(payload),
    onSuccess: (data) => refresh(data),
  });
};

export const useCancelRentRequest = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ id, remark }: { id: number; remark: string }) => rentRequestService.cancel(id, remark),
    onSuccess: (data) => refresh(data),
  });
};

export const useAddRequestItem = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ requestId, item }: { requestId: number; item: RentalRequestItemPayload }) =>
      rentRequestService.addItem(requestId, item),
    onSuccess: (data) => refresh(data),
  });
};

export const useRemoveRequestItem = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (itemId: number) => rentRequestService.removeItem(itemId),
    onSuccess: (data) => refresh(data),
  });
};

export const useUpdateItemQuantity = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      rentRequestService.updateItemQuantity(itemId, quantity),
    onSuccess: (data) => refresh(data),
  });
};
