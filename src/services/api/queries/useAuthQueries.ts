import { useQuery } from "@tanstack/react-query";
import { authService } from "@/services/auth/authService";

export const AUTH_QUERY_KEYS = {
  businessSectors: ["public", "business-sectors"] as const,
  organizationTypes: ["public", "organization-types"] as const,
};

export const useGetBusinessSectors = () => {
  return useQuery<string[]>({
    queryKey: AUTH_QUERY_KEYS.businessSectors,
    queryFn: () => authService.getBusinessSectors(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useGetOrganizationTypes = () => {
  return useQuery<string[]>({
    queryKey: AUTH_QUERY_KEYS.organizationTypes,
    queryFn: () => authService.getOrganizationTypes(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};
