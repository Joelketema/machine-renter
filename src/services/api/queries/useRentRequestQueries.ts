import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectService } from "@/services/project/projectService";
import { rentRequestService } from "@/services/rentRequest/rentRequestService";
import { contractService, quotationService } from "@/services/contract/contractService";
import {
  CreateProjectPayload,
  Project,
  RentalRequestCreatePayload,
  RentalRequestItemPayload,
  RentRequest,
  Contract,
  Quotation,
  RequestUpdateProperty,
  PAYMENT_TERMS,
} from "@/types/rentRequest";

export const RENTER_KEYS = {
  projects: ["projects"] as const,
  requests: ["rentRequests"] as const,
  request: (id: number | string) => ["rentRequests", "detail", String(id)] as const,
  quotations: (requestId: number | string) => ["quotations", String(requestId)] as const,
  contracts: ["contracts"] as const,
  contract: (id: number | string) => ["contracts", "detail", String(id)] as const,
  contractByRequest: (requestId: number | string) => ["contracts", "byRequest", String(requestId)] as const,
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

export const useRequestQuotations = (requestId?: number | string) =>
  useQuery<Quotation[]>({
    queryKey: RENTER_KEYS.quotations(requestId || ""),
    queryFn: () => quotationService.getByRequest(requestId as string),
    enabled: Boolean(requestId),
  });

export const useMyContracts = () =>
  useQuery<Contract[]>({ queryKey: RENTER_KEYS.contracts, queryFn: contractService.getList, staleTime: 30_000 });

export const useContractDetail = (id?: string) =>
  useQuery<Contract>({
    queryKey: RENTER_KEYS.contract(id || ""),
    queryFn: () => contractService.getDetail(id as string),
    enabled: Boolean(id),
  });

export const useContractByRequest = (requestId?: number | string) =>
  useQuery<Contract | null>({
    queryKey: RENTER_KEYS.contractByRequest(requestId || ""),
    queryFn: () => contractService.getByRequest(requestId as string),
    enabled: Boolean(requestId),
  });

// Contracts the API returns are filtered to the renter's own requests (it has returned others' before).
export const useOwnContracts = () => {
  const contractsQuery = useMyContracts();
  const requestsQuery = useMyRentRequests();
  const contracts = useMemo(() => {
    const ids = new Set((requestsQuery.data || []).map((r) => r.id));
    return (contractsQuery.data || []).filter((c) => c.request?.id && ids.has(c.request.id));
  }, [contractsQuery.data, requestsQuery.data]);
  return {
    contracts,
    isLoading: contractsQuery.isLoading || requestsQuery.isLoading,
    isError: contractsQuery.isError || requestsQuery.isError,
    refetch: () => {
      contractsQuery.refetch();
      requestsQuery.refetch();
    },
  };
};

// Payment terms from the API, or the built-in list if it's unavailable.
export const usePaymentTerms = () => {
  const { data } = useQuery<string[]>({
    queryKey: ["options", "payment-terms"],
    queryFn: rentRequestService.getPaymentTerms,
    staleTime: 1000 * 60 * 30,
  });
  return data && data.length > 0 ? data : [...PAYMENT_TERMS];
};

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

export const useUpdateRentRequest = () => {
  const refresh = useRefresh();
  return useMutation({
    // Applies several property changes one after another; returns the last response.
    mutationFn: async ({ id, changes }: { id: number; changes: [RequestUpdateProperty, string][] }) => {
      let last: RentRequest | undefined;
      for (const [property, value] of changes) last = await rentRequestService.update(id, property, value);
      return last;
    },
    onSuccess: (data) => refresh(data),
  });
};

export const useDeleteRentRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => rentRequestService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: RENTER_KEYS.requests }),
  });
};

export const useUpdateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, changes }: { id: number; changes: [string, string][] }) => {
      for (const [property, value] of changes) await projectService.update(id, property, value);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RENTER_KEYS.projects });
      qc.invalidateQueries({ queryKey: RENTER_KEYS.requests });
    },
  });
};

const useQuotationAction = (action: (id: number) => Promise<Quotation>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: number; requestId: number }) => action(id),
    onSuccess: (_data, { requestId }) => {
      qc.invalidateQueries({ queryKey: RENTER_KEYS.quotations(requestId) });
      qc.invalidateQueries({ queryKey: RENTER_KEYS.request(requestId) });
      qc.invalidateQueries({ queryKey: RENTER_KEYS.requests });
    },
  });
};

export const useSelectQuotation = () => useQuotationAction(quotationService.select);
export const useRejectQuotation = () => useQuotationAction(quotationService.reject);

export const useApproveContract = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => contractService.approve(id),
    onSuccess: (data) => {
      if (data?.id) qc.setQueryData(RENTER_KEYS.contract(data.id), data);
      qc.invalidateQueries({ queryKey: RENTER_KEYS.contracts });
      qc.invalidateQueries({ queryKey: RENTER_KEYS.requests });
    },
  });
};
