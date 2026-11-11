import { useQuery } from "@tanstack/react-query";
import { locationService } from "@/services/location/locationService";

export const LOCATION_KEYS = { list: ["location", "list"] as const };

export const useLocations = (enabled = true) =>
  useQuery({
    queryKey: LOCATION_KEYS.list,
    queryFn: locationService.getLocations,
    staleTime: 1000 * 60 * 30,
    enabled,
  });
