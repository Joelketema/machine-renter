import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/services/api/apiClient";

/* ---------- Types (DTOs from the account API) ---------- */

export interface MLocation {
  id: number;
  name?: string | null;
  formattedAddress?: string | null;
  am?: string | null;
}
export interface MStatus {
  id?: number;
  status: string;
  dateTime?: string | null;
  remark?: string | null;
}
export interface MCategory {
  id: number;
  category: string;
  disabled?: boolean;
}
export interface MSubCategory {
  id: number;
  name: string;
  disabled?: boolean;
}
export interface MBrand {
  id: number;
  name: string;
  country?: string | null;
  subCategory?: MSubCategory | null;
  disabled?: boolean;
}
export interface MRequest {
  id: number;
  account?: { id?: number; username?: string | null; mobile?: string | null } | null;
  quantity?: number | null;
  subCategory?: MSubCategory | null;
  brand?: MBrand | null;
  location?: MLocation | null;
  region?: string | null;
  locationSpecialName?: string | null;
  includeDelivery?: boolean | null;
  unit?: string | null;
  description?: string | null;
  dateCreated?: string | null;
  statuses?: MStatus[] | null;
}
export interface MContract {
  id: number;
  respondedDate?: string | null;
  remark?: string | null;
  buyerComment?: string | null;
  supplierComment?: string | null;
  supplierApproved?: boolean | null;
  buyerApproved?: boolean | null;
  buyerCommentedDate?: string | null;
  supplierCommentedDate?: string | null;
  statuses?: MStatus[] | null;
  quotation?: MQuote | null;
}
export interface MQuote {
  id: number;
  request?: MRequest | null;
  pricePerUnit?: number | null;
  totalPrice?: number | null;
  respondedDate?: string | null;
  remark?: string | null;
  selectedByAccount?: string | null;
  selectedAccountId?: number | null;
  selected?: boolean;
  locked?: boolean;
  contract?: MContract | null;
}
export interface MQuoteRequest {
  id: number;
  responded?: boolean;
  respondedDate?: string | null;
  request?: MRequest | null;
  quotation?: MQuote | null;
}
export interface MPage<T> {
  items: T[];
  page: number;
  pageSize: number;
  total?: number;
  hasMore: boolean;
}
export interface CreateMaterialRequestPayload {
  quantity: number;
  subCategoryId: number;
  materialBrandId?: number;
  locationId?: number;
  region?: string;
  locationSpecialName?: string;
  includeDelivery?: boolean;
  unit: string;
  description?: string;
}

export const MATERIAL_UNITS = [
  "KILOGRAM", "METRIC_TON", "GRAM", "BAG", "SACK", "PIECE", "UNIT", "ITEM", "PAIR", "SET", "DOZEN",
  "CUBIC_METER", "CUBIC_FOOT", "CUBIC_YARD", "LITER", "MILLILITER", "METER", "CENTIMETER", "MILLIMETER",
  "KILOMETER", "INCH", "FOOT", "SQUARE_METER", "SQUARE_FOOT", "SQUARE_YARD", "SQUARE_MILLIMETER",
  "CUBIC_CENTIMETER", "MILLIGRAM", "PACK", "BOX", "CARTON", "BUNDLE", "ROLL", "COIL", "BALE", "PALLET",
  "DRUM", "BARREL", "CAN", "BUCKET", "BOTTLE", "TUBE", "SHEET", "BOARD", "PANEL", "BAR", "ROD", "PIPE",
  "BLOCK", "BRICK", "TILE", "SLAB", "PLANK", "BEAM", "COLUMN", "REAM", "LOAD", "TRUCKLOAD", "TRIP", "LOT",
] as const;

/** Latest entry of a status history. */
export const latestStatus = (statuses?: MStatus[] | null): string | undefined => {
  const list = [...(statuses || [])].filter((s) => s?.status);
  if (list.length === 0) return undefined;
  list.sort((a, b) => (a.dateTime || "").localeCompare(b.dateTime || "") || (a.id ?? 0) - (b.id ?? 0));
  return list[list.length - 1].status;
};

/* ---------- Requests ---------- */

const listOf = <T>(data: any): T[] => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.content)) return data.content;
  return [];
};

const get = async <T>(url: string): Promise<T> => (await apiClient<null, T>({ method: "GET", url }, true)).data;
const post = async <T>(url: string, data?: unknown): Promise<T> =>
  (await apiClient<unknown, T>({ method: "POST", url, data }, true)).data;

/** One page of a list that takes an ApiPageRequest body (pageNumber is zero-based). */
const page = async <T>(url: string, pageNo: number, pageSize: number): Promise<MPage<T>> => {
  const data = await post<any>(url, { pageNumber: Math.max(0, pageNo - 1), pageSize, sortBy: "", sortDirection: "DESC", keyword: "" });
  const items = listOf<T>(data);
  const total = data?.apiPageRequest?.totalElements ?? data?.totalElements;
  const known = typeof total === "number" && total >= 0;
  return { items, page: pageNo, pageSize, total: known ? total : undefined, hasMore: known ? pageNo * pageSize < total : items.length >= pageSize };
};

export const materialApi = {
  // Catalog
  categories: async () => listOf<MCategory>(await get("material/category/list")),
  searchSubCategories: async (key: string) =>
    listOf<MSubCategory>(await get(`material/sub-category/search/${encodeURIComponent(key)}`)),
  brands: async () => listOf<MBrand>(await get("material/brand/list")),

  // My material requests: POST material/request/search answers with the signed-in account's own.
  myRequests: (p: number, size: number) => page<MRequest>("material/request/search", p, size),
  request: (id: number) => get<MRequest>(`material/request/detail/${id}`),
  createRequest: (payload: CreateMaterialRequestPayload) => post<MRequest>("material/request/create", payload),
  // Not in Swagger yet: assumed GET like the other deletes.
  deleteRequest: (id: number) => get<string>(`material/request/delete/${id}`),
  quotesForRequest: async (requestId: number) => listOf<MQuote>(await get(`material/request/quotation/get/by/request/${requestId}`)),
  selectQuote: (id: number) => get<MQuote>(`material/request/quotation/select/${id}`),

  // Material contracts of this account that are still running (a number).
  contracts: (p: number, size: number) => page<MContract>("material/contract/list", p, size),
  contract: (id: number) => get<MContract>(`material/contract/detail/${id}`),
  approveContract: (id: number) => get<MContract>(`material/contract/approve/${id}`),
  activeContracts: async () => Number(await get<number>("material/contract/count/active")) || 0,

  // Quotation requests sent to this account
  pendingQuoteRequests: async () => Number(await get<number>("material/request/quotation/request/pending")) || 0,
  quoteRequests: (p: number, size: number) => page<MQuoteRequest>("material/request/quotation/request/list", p, size),
  quoteRequest: (id: number) => get<MQuoteRequest>(`material/request/quotation/request/detail/${id}`),

  // Quotations
  quotes: (p: number, size: number) => page<MQuote>("material/request/quotation/list", p, size),
  quote: (id: number) => get<MQuote>(`material/request/quotation/detail/${id}`),
  createQuote: (payload: { requestId: number; pricePerUnit: number; remark?: string }) =>
    post<MQuote>("material/request/quotation/create", payload),
  updateQuotePrice: ({ id, price }: { id: number; price: number }) =>
    get<MQuote>(`material/request/quotation/${id}/update/price/${price}`),
  deleteQuote: (id: number) => get<string>(`material/request/quotation/delete/${id}`),
};

/* ---------- Hooks ---------- */

const K = ["mat"] as const;

export const useMaterialCategories = (enabled = true) =>
  useQuery({ queryKey: [...K, "categories"], queryFn: materialApi.categories, staleTime: 1000 * 60 * 10, enabled });
/** Runs only for a key the user submitted (Enter or the Search button). */
export const useSubCategorySearch = (key: string) =>
  useQuery({
    queryKey: [...K, "sub-category-search", key],
    queryFn: () => materialApi.searchSubCategories(key),
    enabled: key.length > 0,
    staleTime: 1000 * 60 * 5,
  });
export const useMaterialBrands = (enabled = true) =>
  useQuery({ queryKey: [...K, "brands"], queryFn: materialApi.brands, staleTime: 1000 * 60 * 10, enabled });

export const useMyMaterialRequests = (p: number, size: number) =>
  useQuery({ queryKey: [...K, "requests", p, size], queryFn: () => materialApi.myRequests(p, size), placeholderData: keepPreviousData });
export const useMaterialRequestDetail = (id: number | null) =>
  useQuery({ queryKey: [...K, "request", id || 0], queryFn: () => materialApi.request(id as number), enabled: Boolean(id) });
export const useQuotesForRequest = (requestId: number | null) =>
  useQuery({
    queryKey: [...K, "request-quotes", requestId || 0],
    queryFn: () => materialApi.quotesForRequest(requestId as number),
    enabled: Boolean(requestId),
  });

export const useMaterialContracts = (p: number, size: number) =>
  useQuery({ queryKey: [...K, "contracts", p, size], queryFn: () => materialApi.contracts(p, size), placeholderData: keepPreviousData });
export const useMaterialContractDetail = (id: number | null) =>
  useQuery({ queryKey: [...K, "contract", id || 0], queryFn: () => materialApi.contract(id as number), enabled: Boolean(id) });
export const useActiveMaterialContracts = () =>
  useQuery({ queryKey: [...K, "contracts", "active-count"], queryFn: materialApi.activeContracts, staleTime: 1000 * 60, retry: false });
export const usePendingQuoteRequests = () =>
  useQuery({ queryKey: [...K, "quote-requests", "pending"], queryFn: materialApi.pendingQuoteRequests, staleTime: 1000 * 60, retry: false });
export const useQuoteRequests = (p: number, size: number) =>
  useQuery({ queryKey: [...K, "quote-requests", p, size], queryFn: () => materialApi.quoteRequests(p, size), placeholderData: keepPreviousData });
export const useQuoteRequestDetail = (id: number | null) =>
  useQuery({ queryKey: [...K, "quote-request", id || 0], queryFn: () => materialApi.quoteRequest(id as number), enabled: Boolean(id) });

export const useMaterialQuotes = (p: number, size: number) =>
  useQuery({ queryKey: [...K, "quotes", p, size], queryFn: () => materialApi.quotes(p, size), placeholderData: keepPreviousData });
export const useMaterialQuoteDetail = (id: number | null) =>
  useQuery({ queryKey: [...K, "quote", id || 0], queryFn: () => materialApi.quote(id as number), enabled: Boolean(id) });

const useAction = <A, R>(fn: (arg: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: K }) });
};

export const useCreateMaterialRequest = () => useAction(materialApi.createRequest);
export const useDeleteMaterialRequest = () => useAction(materialApi.deleteRequest);
export const useSelectMaterialQuote = () => useAction(materialApi.selectQuote);
export const useCreateMaterialQuote = () => useAction(materialApi.createQuote);
export const useUpdateMaterialQuotePrice = () => useAction(materialApi.updateQuotePrice);
export const useDeleteMaterialQuote = () => useAction(materialApi.deleteQuote);
export const useApproveMaterialContract = () => useAction(materialApi.approveContract);
