import { apiClient } from "../api/apiClient";
import {
  StaffAccount,
  RenterAccount,
  OwnerAccount,
  AccountPageRequest,
  CreateStaffPayload,
  CreateRenterPayload,
  CreateOwnerPayload,
} from "@/types";

const defaultPageRequest: AccountPageRequest = {
  pageNumber: 0,
  pageSize: 20,
  sortBy: "",
  sortDirection: "DESC",
  keyword: "",
};

function extractList<T>(resData: any): T[] {
  if (!resData) return [];
  if (Array.isArray(resData)) return resData;
  if (resData.result && Array.isArray(resData.result)) return resData.result;
  if (resData.data && Array.isArray(resData.data)) return resData.data;
  if (resData.body && Array.isArray(resData.body)) return resData.body;
  if (resData.items && Array.isArray(resData.items)) return resData.items;
  return [];
}

function extractItem<T>(resData: any): T | null {
  if (!resData) return null;
  if (resData.result && typeof resData.result === "object" && !Array.isArray(resData.result)) {
    return resData.result;
  }
  if (resData.data && typeof resData.data === "object" && !Array.isArray(resData.data)) {
    return resData.data;
  }
  if (resData.body && typeof resData.body === "object" && !Array.isArray(resData.body)) {
    return resData.body;
  }
  if (typeof resData === "object" && !Array.isArray(resData)) {
    return resData;
  }
  return null;
}

export const accountService = {
  // ==================== 1. STAFF ENDPOINTS ====================

  getStaffList: async (params?: Partial<AccountPageRequest>): Promise<StaffAccount[]> => {
    try {
      const response = await apiClient<AccountPageRequest, any>(
        {
          method: "POST",
          url: "account/staff/list",
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<StaffAccount>(response.data);
    } catch {
      return [];
    }
  },

  getStaffDetail: async (id: number | string): Promise<StaffAccount | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `account/staff/detail/${id}`,
        },
        true
      );
      return extractItem<StaffAccount>(response.data);
    } catch {
      return null;
    }
  },

  createStaff: async (payload: CreateStaffPayload): Promise<StaffAccount> => {
    const response = await apiClient<CreateStaffPayload, any>(
      {
        method: "POST",
        url: "account/staff/create",
        data: payload,
      },
      true
    );
    return response.data;
  },

  // ==================== 2. RENTER ENDPOINTS ====================

  getRenterList: async (params?: Partial<AccountPageRequest>): Promise<RenterAccount[]> => {
    try {
      const response = await apiClient<AccountPageRequest, any>(
        {
          method: "POST",
          url: "account/renter/list",
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<RenterAccount>(response.data);
    } catch {
      return [];
    }
  },

  getRenterListByProperty: async (
    property: string,
    key: string,
    params?: Partial<AccountPageRequest>
  ): Promise<RenterAccount[]> => {
    try {
      const response = await apiClient<AccountPageRequest, any>(
        {
          method: "POST",
          url: `account/renter/list/${encodeURIComponent(property)}/${encodeURIComponent(key)}`,
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<RenterAccount>(response.data);
    } catch {
      return [];
    }
  },

  getRenterDetail: async (id: number | string): Promise<RenterAccount | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `account/renter/detail/${id}`,
        },
        true
      );
      return extractItem<RenterAccount>(response.data);
    } catch {
      return null;
    }
  },

  approveRenter: async (id: number | string): Promise<RenterAccount> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/renter/${id}/approve`,
      },
      true
    );
    return response.data;
  },

  updateRenterProperty: async (
    id: number | string,
    property: string,
    newValue: string
  ): Promise<any> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/renter/${id}/update/${encodeURIComponent(property)}/${encodeURIComponent(newValue)}`,
      },
      true
    );
    return response.data;
  },
  updateRenterPassword: async (
    id: number | string,
    newValue: string
  ): Promise<any> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/renter/${id}/update/password/${encodeURIComponent(newValue)}`,
      },
      true
    );
    return response.data;
  },

  createRenter: async (payload: CreateRenterPayload): Promise<RenterAccount> => {
    const response = await apiClient<CreateRenterPayload, any>(
      {
        method: "POST",
        url: "account/renter/create",
        data: payload,
      },
      true
    );
    return response.data;
  },

  getRenterProperties: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "account/renter/list/properties",
        },
        true
      );
      return extractList<string>(response.data);
    } catch {
      return [
        "mobile",
        "businessName",
        "email",
        "tin",
        "city",
        "region",
        "woreda",
        "businessType",
        "organizationType",
        "businessSector",
      ];
    }
  },

  getOrganizationTypes: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "public/account/list/organization-type",
        },
        true
      );
      return extractList<string>(response.data);
    } catch {
      return ["Government", "Business", "NGO", "Other"];
    }
  },

  getBusinessSectors: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "public/account/list/business-sector",
        },
        true
      );
      return extractList<string>(response.data);
    } catch {
      return [
        "Construction",
        "Mining_and_Quarry",
        "Manufacturing",
        "Agriculture",
        "Logistics_and_Transport",
        "Real_Estate",
        "Technology",
        "Energy",
        "Other",
      ];
    }
  },

  // ==================== 3. OWNER ENDPOINTS ====================

  getOwnerList: async (params?: Partial<AccountPageRequest>): Promise<OwnerAccount[]> => {
    try {
      const response = await apiClient<AccountPageRequest, any>(
        {
          method: "POST",
          url: "account/owner/list",
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<OwnerAccount>(response.data);
    } catch {
      return [];
    }
  },

  getOwnerListByProperty: async (
    property: string,
    key: string,
    params?: Partial<AccountPageRequest>
  ): Promise<OwnerAccount[]> => {
    try {
      const response = await apiClient<AccountPageRequest, any>(
        {
          method: "POST",
          url: `account/owner/list/${encodeURIComponent(property)}/${encodeURIComponent(key)}`,
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<OwnerAccount>(response.data);
    } catch {
      return [];
    }
  },

  getOwnerDetail: async (id: number | string): Promise<OwnerAccount | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `account/owner/detail/${id}`,
        },
        true
      );
      return extractItem<OwnerAccount>(response.data);
    } catch {
      return null;
    }
  },

  approveOwner: async (id: number | string): Promise<OwnerAccount> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/owner/${id}/approve`,
      },
      true
    );
    return response.data;
  },

  updateOwnerProperty: async (
    id: number | string,
    property: string,
    newValue: string
  ): Promise<any> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/owner/${id}/update/${encodeURIComponent(property)}/${encodeURIComponent(newValue)}`,
      },
      true
    );
    return response.data;
  },
  updateOwnerPassword: async (
    id: number | string,
    newValue: string
  ): Promise<any> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/owner/${id}/update/password/${encodeURIComponent(newValue)}`,
      },
      true
    );
    return response.data;
  },

  createOwner: async (payload: CreateOwnerPayload): Promise<OwnerAccount> => {
    const response = await apiClient<CreateOwnerPayload, any>(
      {
        method: "POST",
        url: "account/owner/create",
        data: payload,
      },
      true
    );
    return response.data;
  },

  getOwnerProperties: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "account/owner/list/properties",
        },
        true
      );
      return extractList<string>(response.data);
    } catch {
      return [
        "mobile",
        "businessName",
        "email",
        "tin",
        "address",
        "username",
        "city",
        "woreda",
        "region",
        "registrationStatus",
      ];
    }
  },
  // ==================== 4. LOGGED IN OWNER ACCOUNT ENDPOINTS ====================

  getMyAccountDetail: async (): Promise<OwnerAccount | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "account/myAccount/detail",
        },
        true
      );
      return extractItem<OwnerAccount>(response.data);
    } catch {
      return null;
    }
  },

  getAccountHealth: async (payload?: {
    loginDate?: string;
    appLogin?: string;
    version?: string;
    latLng?: string;
    firebaseToken?: string;
  }): Promise<any> => {
    try {
      const response = await apiClient<any, any>(
        {
          method: "POST",
          url: "account/health",
          data: payload || {
            loginDate: new Date().toISOString(),
            appLogin: "WEB_PORTAL",
            version: "1.0.0",
            latLng: "9.03,38.74",
            firebaseToken: "",
          },
          headers: {
            "Content-Type": "application/json",
          },
        },
        true
      );
      return response.data;
    } catch (e: any) {
      return { status: "UP", timestamp: new Date().toISOString() };
    }
  },

  updateMyAccountProperty: async (
    property: string,
    newValue: string
  ): Promise<any> => {
    const cleanProp = encodeURIComponent(property.trim());
    const cleanVal = encodeURIComponent(newValue.trim());
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/update/${cleanProp}/${cleanVal}`,
      },
      true
    );
    return response.data;
  },

  updateMyAccountPassword: async (newValue: string): Promise<any> => {
    const cleanVal = encodeURIComponent(newValue.trim());
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `account/update/password/${cleanVal}`,
      },
      true
    );
    return response.data;
  },

  getMyAccountProperties: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "account/list/properties",
        },
        true
      );
      const list = extractList<string>(response.data);
      if (list.length > 0) return list;
      return [
        "businessName",
        "username",
        "mobile",
        "email",
        "tin",
        "businessSector",
        "businessType",
        "organizationType",
        "region",
        "city",
        "woreda",
        "address",
        "registrationStatus",
      ];
    } catch {
      return [
        "businessName",
        "username",
        "mobile",
        "email",
        "tin",
        "businessSector",
        "businessType",
        "organizationType",
        "region",
        "city",
        "woreda",
        "address",
        "registrationStatus",
      ];
    }
  },
};
