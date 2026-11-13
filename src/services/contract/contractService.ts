import { apiClient } from "../api/apiClient";
import { Contract, Quotation } from "@/types/rentRequest";

const pageRequest = {
  pageNumber: 0,
  pageSize: 200,
  sortBy: "",
  sortDirection: "DESC",
  keyword: "",
};

// Lists come as { apiPageRequest, result }, a plain array, or an empty body when there's nothing.
const asArray = <T>(data: any): T[] => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.result)) return data.result;
  return [];
};

export const quotationService = {
  // GET rent/request/quotation/list/by/request/item/{requestItemId} -> the quotes for one machine line
  getByRequestItem: async (requestItemId: number | string): Promise<Quotation[]> => {
    const response = await apiClient<null, any>(
      { method: "GET", url: `rent/request/quotation/list/by/request/item/${requestItemId}` },
      true
    );
    return asArray<Quotation>(response.data);
  },

  // POST rent/request/quotation/detail/{id} -> one quote with its machine
  getDetail: async (id: number | string): Promise<Quotation | null> => {
    const response = await apiClient<null, Quotation>({ method: "POST", url: `rent/request/quotation/detail/${id}` }, true);
    return response.data && typeof response.data === "object" ? response.data : null;
  },

  // POST rent/request/quotation/select/{id}
  select: async (id: number): Promise<Quotation> => {
    const response = await apiClient<null, Quotation>({ method: "POST", url: `rent/request/quotation/select/${id}` }, true);
    return response.data;
  },

  // POST rent/request/quotation/reject/{id}
  reject: async (id: number): Promise<Quotation> => {
    const response = await apiClient<null, Quotation>({ method: "POST", url: `rent/request/quotation/reject/${id}` }, true);
    return response.data;
  },
};

export const contractService = {
  // POST contract/list
  getList: async (): Promise<Contract[]> => {
    const response = await apiClient<typeof pageRequest, any>(
      { method: "POST", url: "contract/list", data: pageRequest },
      true
    );
    return asArray<Contract>(response.data);
  },

  // GET contract/detail/{id} (includes the price breakdown, which the list leaves out)
  getDetail: async (id: number | string): Promise<Contract> => {
    const response = await apiClient<null, Contract>({ method: "GET", url: `contract/detail/${id}` }, true);
    return response.data;
  },

  // GET contract/list/by/request/{requestId} -> one contract, or an empty body
  getByRequest: async (requestId: number | string): Promise<Contract | null> => {
    const response = await apiClient<null, any>({ method: "GET", url: `contract/list/by/request/${requestId}` }, true);
    const data = response.data;
    if (Array.isArray(data)) return data[0] || null;
    return data && typeof data === "object" && data.id ? data : null;
  },

  // GET contract/approve/{id}
  approve: async (id: number): Promise<Contract> => {
    const response = await apiClient<null, Contract>({ method: "GET", url: `contract/approve/${id}` }, true);
    return response.data;
  },
};
