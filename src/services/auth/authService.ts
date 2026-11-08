import { apiClient } from "../api/apiClient";
import { LoginPayload, OtpPayload } from "@/types";
import { RenterRegisterPayload } from "@/types/account";

export const authService = {
  // 1. Renter Login Step 1: POST public/accounts/login/login1/{username}
  login: async (payload: LoginPayload) => {
    const username = encodeURIComponent(payload.username.trim());
    const response = await apiClient<any, any>({
      method: "POST",
      url: `public/accounts/login/login1/${username}`,
      data: {
        password: payload.password || "",
      },
    });
    return response.data;
  },

  // 2. Renter Login Step 2: POST public/accounts/login/otp
  confirmOtp: async (otp: string, jwtToken: string) => {
    const response = await apiClient<OtpPayload, any>({
      method: "POST",
      url: "public/accounts/login/otp",
      data: {
        jwtToken,
        otp,
      },
    });
    return response.data;
  },

  // 3. Renter Registration: POST public/accounts/renter/register
  //    The payload can carry a rental request, so registering and requesting machines is one call.
  register: async (payload: RenterRegisterPayload) => {
    const response = await apiClient<RenterRegisterPayload, any>({
      method: "POST",
      url: "public/accounts/renter/register",
      data: payload,
    });
    return response.data;
  },

  // Regenerate Mobile Confirmation OTP: POST public/accounts/mobile/confirm/generate/{mobile}
  generateMobileOtp: async (mobile: string) => {
    const cleanMobile = encodeURIComponent(mobile.trim());
    const response = await apiClient<null, any>({
      method: "POST",
      url: `public/accounts/mobile/confirm/generate/${cleanMobile}`,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response.data;
  },
  // 4. Confirm Mobile: POST public/accounts/mobile/confirm/{mobile}/{otp}
  confirmMobile: async (mobile: string, otp: string) => {
    const cleanMobile = encodeURIComponent(mobile.trim());
    const cleanOtp = encodeURIComponent(otp.trim());
    const response = await apiClient<any, any>({
      method: "POST",
      url: `public/accounts/mobile/confirm/${cleanMobile}/${cleanOtp}`,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response.data;
  },

  // 5. GET public/accounts/list/business-sector
  getBusinessSectors: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>({
        method: "GET",
        url: "public/accounts/list/business-sector",
      });
      if (Array.isArray(response.data)) return response.data;
      if (response.data && Array.isArray(response.data.result)) return response.data.result;
      if (response.data && Array.isArray(response.data.content)) return response.data.content;
      return [];
    } catch {
      return [];
    }
  },

  // 6. GET public/accounts/list/organization-type
  getOrganizationTypes: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>({
        method: "GET",
        url: "public/accounts/list/organization-type",
      });
      if (Array.isArray(response.data)) return response.data;
      if (response.data && Array.isArray(response.data.result)) return response.data.result;
      if (response.data && Array.isArray(response.data.content)) return response.data.content;
      return [];
    } catch {
      return [];
    }
  },
};
