import { useQuery } from "@tanstack/react-query";
import { accountService } from "@/services/account/accountService";
import {
  StaffAccount,
  RenterAccount,
  OwnerAccount,
  AccountPageRequest,
} from "@/types";

export const ACCOUNT_QUERY_KEYS = {
  staffList: (params?: Partial<AccountPageRequest>) => ["account", "staff", "list", params] as const,
  staffDetail: (id: number | string) => ["account", "staff", "detail", String(id)] as const,
  renterList: (params?: Partial<AccountPageRequest>) => ["account", "renter", "list", params] as const,
  renterDetail: (id: number | string) => ["account", "renter", "detail", String(id)] as const,
  renterProperties: ["account", "renter", "properties"] as const,
  ownerList: (params?: Partial<AccountPageRequest>) => ["account", "owner", "list", params] as const,
  ownerDetail: (id: number | string) => ["account", "owner", "detail", String(id)] as const,
  ownerProperties: ["account", "owner", "properties"] as const,
};

// Staff hooks
export const useGetStaffList = (params?: Partial<AccountPageRequest>) => {
  return useQuery<StaffAccount[]>({
    queryKey: ACCOUNT_QUERY_KEYS.staffList(params),
    queryFn: () => accountService.getStaffList(params),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetStaffDetail = (id: number | string | null) => {
  return useQuery<StaffAccount | null>({
    queryKey: ACCOUNT_QUERY_KEYS.staffDetail(id || ""),
    queryFn: () => (id ? accountService.getStaffDetail(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
};

// Renter hooks
export const useGetRenterList = (params?: Partial<AccountPageRequest>) => {
  return useQuery<RenterAccount[]>({
    queryKey: ACCOUNT_QUERY_KEYS.renterList(params),
    queryFn: () => accountService.getRenterList(params),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetRenterDetail = (id: number | string | null) => {
  return useQuery<RenterAccount | null>({
    queryKey: ACCOUNT_QUERY_KEYS.renterDetail(id || ""),
    queryFn: () => (id ? accountService.getRenterDetail(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetRenterProperties = () => {
  return useQuery<string[]>({
    queryKey: ACCOUNT_QUERY_KEYS.renterProperties,
    queryFn: () => accountService.getRenterProperties(),
    staleTime: 1000 * 60 * 60,
  });
};

// Owner hooks
export const useGetOwnerList = (params?: Partial<AccountPageRequest>) => {
  return useQuery<OwnerAccount[]>({
    queryKey: ACCOUNT_QUERY_KEYS.ownerList(params),
    queryFn: () => accountService.getOwnerList(params),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetOwnerDetail = (id: number | string | null) => {
  return useQuery<OwnerAccount | null>({
    queryKey: ACCOUNT_QUERY_KEYS.ownerDetail(id || ""),
    queryFn: () => (id ? accountService.getOwnerDetail(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetOwnerProperties = () => {
  return useQuery<string[]>({
    queryKey: ACCOUNT_QUERY_KEYS.ownerProperties,
    queryFn: () => accountService.getOwnerProperties(),
    staleTime: 1000 * 60 * 60,
  });
};

// Enum hooks
export const useGetOrganizationTypes = () => {
  return useQuery<string[]>({
    queryKey: ["account", "organization-types"],
    queryFn: () => accountService.getOrganizationTypes(),
    staleTime: 1000 * 60 * 30, // 30 mins
  });
};

export const useGetBusinessSectors = () => {
  return useQuery<string[]>({
    queryKey: ["account", "business-sectors"],
    queryFn: () => accountService.getBusinessSectors(),
    staleTime: 1000 * 60 * 30, // 30 mins
  });
};


// Logged in owner queries
export const useGetMyAccountDetail = () => {
  return useQuery<OwnerAccount | null>({
    queryKey: ["account", "myAccount", "detail"],
    queryFn: () => accountService.getMyAccountDetail(),
    staleTime: 1000 * 60 * 3, // 3 minutes
  });
};

export const useGetMyAccountProperties = () => {
  return useQuery<string[]>({
    queryKey: ["account", "myAccount", "properties"],
    queryFn: () => accountService.getMyAccountProperties(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useGetAccountHealth = (payload?: any) => {
  return useQuery<any>({
    queryKey: ["account", "health", payload],
    queryFn: () => accountService.getAccountHealth(payload),
    staleTime: 1000 * 60 * 5,
  });
};
