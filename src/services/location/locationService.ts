import { apiClient } from "../api/apiClient";
import { GeoLocation } from "@/types/location";

export const locationService = {
  // POST public/location/list -> LocationEntity[] (no auth). The owner API has no create endpoint.
  getLocations: async (): Promise<GeoLocation[]> => {
    const response = await apiClient<null, any>({ method: "POST", url: "public/location/list" });
    const data = response.data;
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.result) ? data.result : [];
  },
};
