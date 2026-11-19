import { apiClient } from "../api/apiClient";
import { RentalRequestCreatePayload, RentalRequestItemPayload, RentRequest, RentRequestItemProperty, RequestUpdateProperty } from "@/types/rentRequest";

const pageRequest = {
  pageNumber: 0,
  pageSize: 200,
  sortBy: "",
  sortDirection: "DESC",
  keyword: "",
};

const asArray = <T>(data: any): T[] => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.result)) return data.result;
  return [];
};

const formHeaders = { "Content-Type": "application/x-www-form-urlencoded" };

export const rentRequestService = {
  // POST rent/request/list -> { apiPageRequest, result: RentalRequestDto[] }
  getList: async (): Promise<RentRequest[]> => {
    const response = await apiClient<typeof pageRequest, any>(
      { method: "POST", url: "rent/request/list", data: pageRequest },
      true
    );
    return asArray<RentRequest>(response.data);
  },

  // GET rent/request/count/active -> number of this account's rental requests still in progress
  countActive: async (): Promise<number> => {
    const response = await apiClient<null, number>({ method: "GET", url: "rent/request/count/active" }, true);
    return Number(response.data) || 0;
  },

  // GET rent/request/detail/{id}
  getDetail: async (id: number | string): Promise<RentRequest> => {
    const response = await apiClient<null, RentRequest>({ method: "GET", url: `rent/request/detail/${id}` }, true);
    return response.data;
  },

  // POST rent/request/ai/create  prompt=<text> (form) -> RentalRequestCreateModel drafted by AI (nothing is saved)
  aiDraft: async (prompt: string): Promise<RentalRequestCreatePayload> => {
    const response = await apiClient<string, RentalRequestCreatePayload>(
      {
        method: "POST",
        url: "rent/request/ai/create",
        data: new URLSearchParams({ prompt }).toString(),
        headers: formHeaders,
      },
      true
    );
    return response.data;
  },

  // POST rent/request/create (the renter comes from the token)
  create: async (payload: RentalRequestCreatePayload): Promise<RentRequest> => {
    const response = await apiClient<RentalRequestCreatePayload, RentRequest>(
      { method: "POST", url: "rent/request/create", data: payload },
      true
    );
    return response.data;
  },

  // POST rent/request/update/status/{id}?status=&remark=  (no body)
  cancel: async (id: number, remark: string): Promise<RentRequest> => {
    const query = new URLSearchParams({ status: "CANCELLED", remark }).toString();
    const response = await apiClient<null, RentRequest>(
      { method: "POST", url: `rent/request/update/status/${id}?${query}`, headers: formHeaders },
      true
    );
    return response.data;
  },

  // POST rent/request/item/create/{requestId}
  addItem: async (requestId: number, item: RentalRequestItemPayload): Promise<RentRequest> => {
    const response = await apiClient<RentalRequestItemPayload, RentRequest>(
      { method: "POST", url: `rent/request/item/create/${requestId}`, data: item },
      true
    );
    return response.data;
  },

  // DELETE rent/request/item/remove/{id}
  removeItem: async (itemId: number): Promise<RentRequest> => {
    const response = await apiClient<null, RentRequest>(
      { method: "DELETE", url: `rent/request/item/remove/${itemId}` },
      true
    );
    return response.data;
  },

  // POST rent/request/item/update { requestItemId, property, newValue }
  updateItem: async (requestItemId: number, property: RentRequestItemProperty, newValue: string): Promise<RentRequest> => {
    const response = await apiClient<{ requestItemId: number; property: string; newValue: string }, RentRequest>(
      { method: "POST", url: "rent/request/item/update", data: { requestItemId, property, newValue } },
      true
    );
    return response.data;
  },

  // GET rent/request/item/{id}/update/quantity/{quantity}
  updateItemQuantity: async (itemId: number, quantity: number): Promise<RentRequest> => {
    const response = await apiClient<null, RentRequest>(
      { method: "GET", url: `rent/request/item/${itemId}/update/quantity/${quantity}` },
      true
    );
    return response.data;
  },

  // POST rent/request/update  { id, property, newValue }
  update: async (id: number, property: RequestUpdateProperty, newValue: string): Promise<RentRequest> => {
    const response = await apiClient<{ id: number; property: string; newValue: string }, RentRequest>(
      { method: "POST", url: "rent/request/update", data: { id, property, newValue } },
      true
    );
    return response.data;
  },

  // POST rent/request/delete/{id}
  remove: async (id: number): Promise<void> => {
    await apiClient<null, any>({ method: "POST", url: `rent/request/delete/${id}` }, true);
  },

  // GET rent/request/list/payment-terms (falls back to the built-in list)
  getPaymentTerms: async (): Promise<string[]> => {
    const response = await apiClient<null, any>({ method: "GET", url: "rent/request/list/payment-terms" }, true);
    return Array.isArray(response.data) ? response.data : [];
  },
};
