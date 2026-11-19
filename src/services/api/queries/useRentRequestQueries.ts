import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectService } from "@/services/project/projectService";
import { rentRequestService } from "@/services/rentRequest/rentRequestService";
import { contractService, quotationService } from "@/services/contract/contractService";
import {
  CreateProjectPayload,
  Project,
  RentalRequestCreatePayload,
  RentalRequestItemPayload,
  RentRequest,
  RentRequestItemProperty,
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
  // Under the request's key, so accepting/declining a quote refreshes these too.
  itemQuotations: (requestId: number | string, itemId: number | string) =>
    ["quotations", String(requestId), "item", String(itemId)] as const,
  quotation: (id: number | string) => ["quotations", "detail", String(id)] as const,
  contracts: ["contracts"] as const,
  contract: (id: number | string) => ["contracts", "detail", String(id)] as const,
  contractByRequest: (requestId: number | string) => ["contracts", "byRequest", String(requestId)] as const,
};

// ---------- Queries ----------

export const useMyProjects = () =>
  useQuery<Project[]>({ queryKey: RENTER_KEYS.projects, queryFn: projectService.getList, staleTime: 60_000 });

export const useMyRentRequests = () =>
  useQuery<RentRequest[]>({ queryKey: RENTER_KEYS.requests, queryFn: rentRequestService.getList, staleTime: 30_000 });

// Under the requests key, so anything that refreshes requests refreshes this count too.
export const useActiveRentRequestCount = () =>
  useQuery<number>({
    queryKey: [...RENTER_KEYS.requests, "active-count"],
    queryFn: rentRequestService.countActive,
    staleTime: 60_000,
    retry: false,
  });

export const useRentRequestDetail = (id?: string) =>
  useQuery<RentRequest>({
    queryKey: RENTER_KEYS.request(id || ""),
    queryFn: () => rentRequestService.getDetail(id as string),
    enabled: Boolean(id),
  });

/** Quotes for each machine line of a request (one call per line), keyed by line id. */
export const useRequestItemQuotations = (requestId: number | string | undefined, itemIds: number[]) => {
  const results = useQueries({
    queries: itemIds.map((itemId) => ({
      queryKey: RENTER_KEYS.itemQuotations(requestId || "", itemId),
      queryFn: () => quotationService.getByRequestItem(itemId),
      enabled: Boolean(requestId),
    })),
  });
  const byItem = new Map<number, Quotation[]>();
  itemIds.forEach((id, i) => byItem.set(id, (results[i]?.data || []) as Quotation[]));
  return {
    byItem,
    isLoading: results.some((r) => r.isLoading),
    isError: results.some((r) => r.isError),
    refetch: () => Promise.all(results.map((r) => r.refetch())),
  };
};

/** One quote with its machine; loads only when `enabled` (e.g. the machine details are opened). */
export const useQuotationDetail = (id: number, enabled: boolean) =>
  useQuery<Quotation | null>({
    queryKey: RENTER_KEYS.quotation(id),
    queryFn: () => quotationService.getDetail(id),
    enabled,
    staleTime: 60_000,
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

// The renter's contracts, as the API returns them (it is responsible for scoping them to the renter).
export const useOwnContracts = () => {
  const { data = [], isLoading, isError, refetch } = useMyContracts();
  return { contracts: data, isLoading, isError, refetch: () => void refetch() };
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

// AI draft of a rental request; nothing is created until useCreateRentRequest is called with it.
export const useAiDraftRentRequest = () =>
  useMutation({
    mutationFn: (prompt: string) => rentRequestService.aiDraft(prompt),
  });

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

export const useUpdateRequestItem = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ itemId, property, newValue }: { itemId: number; property: RentRequestItemProperty; newValue: string }) =>
      rentRequestService.updateItem(itemId, property, newValue),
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
