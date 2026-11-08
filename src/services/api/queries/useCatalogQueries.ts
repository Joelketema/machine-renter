import { useQuery } from "@tanstack/react-query";
import { catalogService, PublicMachineModel, PublicSubClassification } from "@/services/catalog/catalogService";

export const usePublicSubClassifications = (enabled = true) =>
  useQuery<PublicSubClassification[]>({
    queryKey: ["public", "subClassifications"],
    queryFn: catalogService.getSubClassifications,
    staleTime: 1000 * 60 * 30,
    enabled,
  });

export const usePublicMachineModels = (enabled = true) =>
  useQuery<PublicMachineModel[]>({
    queryKey: ["public", "machineModels"],
    queryFn: catalogService.getModels,
    staleTime: 1000 * 60 * 30,
    enabled,
  });
