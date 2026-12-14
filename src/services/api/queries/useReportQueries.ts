import { useQuery } from "@tanstack/react-query";
import {
  reportService,
  ReportPageRequest,
  StatusReportResponse,
} from "@/services/report/reportService";

export const REPORT_KEYS = {
  all: ["reports"] as const,
  requestStatuses: (params: Partial<ReportPageRequest>) =>
    ["reports", "request-statuses", params] as const,
  contractStatuses: (params: Partial<ReportPageRequest>) =>
    ["reports", "contract-statuses", params] as const,
};

export const useRequestStatusReport = (params: Partial<ReportPageRequest>) =>
  useQuery<StatusReportResponse>({
    queryKey: REPORT_KEYS.requestStatuses(params),
    queryFn: () => reportService.getRequestStatuses(params),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });

export const useContractStatusReport = (params: Partial<ReportPageRequest>) =>
  useQuery<StatusReportResponse>({
    queryKey: REPORT_KEYS.contractStatuses(params),
    queryFn: () => reportService.getContractStatuses(params),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
