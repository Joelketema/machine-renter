import { apiClient } from "../api/apiClient";

export interface ReportPageRequest {
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  sortBy: string;
  sortDirection: "ASC" | "DESC";
  keyword: string;
}

export interface StatusReportItem {
  id: number;
  count: number;
  reportedDateTime: string;
  status: string;
}

export interface StatusReportResponse {
  apiPageRequest: ReportPageRequest;
  result: StatusReportItem[];
}

export const defaultReportPageRequest = (
  overrides?: Partial<ReportPageRequest>
): ReportPageRequest => ({
  pageNumber: 0,
  pageSize: 10,
  totalElements: 0,
  sortBy: "",
  sortDirection: "DESC",
  keyword: "",
  ...overrides,
});

const normalizeResponse = (
  data: any,
  fallbackReq: ReportPageRequest
): StatusReportResponse => {
  if (Array.isArray(data)) {
    return {
      apiPageRequest: { ...fallbackReq, totalElements: data.length },
      result: data,
    };
  }
  const result = Array.isArray(data?.result) ? data.result : [];
  const apiPageRequest: ReportPageRequest = {
    ...fallbackReq,
    ...(data?.apiPageRequest || {}),
    totalElements:
      typeof data?.apiPageRequest?.totalElements === "number"
        ? data.apiPageRequest.totalElements
        : result.length,
  };
  return { apiPageRequest, result };
};

export const reportService = {
  // POST reports/request/statuses
  getRequestStatuses: async (
    params?: Partial<ReportPageRequest>
  ): Promise<StatusReportResponse> => {
    const payload = defaultReportPageRequest(params);
    const response = await apiClient<ReportPageRequest, any>(
      { method: "POST", url: "reports/request/statuses", data: payload },
      true
    );
    return normalizeResponse(response.data, payload);
  },

  // POST reports/contract/statuses
  getContractStatuses: async (
    params?: Partial<ReportPageRequest>
  ): Promise<StatusReportResponse> => {
    const payload = defaultReportPageRequest(params);
    const response = await apiClient<ReportPageRequest, any>(
      { method: "POST", url: "reports/contract/statuses", data: payload },
      true
    );
    return normalizeResponse(response.data, payload);
  },
};
