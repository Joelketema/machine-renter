import { BadgeTone } from "@/materials/ui";
import { useActiveMaterialContracts, useMyMaterialRequests, usePendingQuoteRequests } from "@/materials/api";
import { useActiveRentRequestCount, useMyContracts, useMyProjects } from "@/services/api/queries/useRentRequestQueries";

export interface NavCount {
  n: number;
  tone: BadgeTone;
}

/** Same first page as the material requests list, so they share one call. */
const MATERIAL_PAGE_SIZE = 20;

/** The numbers shown on the menu (sidebar and mobile bar), in place of summary cards. */
export const useNavCounts = () => {
  const { data: projects = [] } = useMyProjects();
  const { data: contracts = [] } = useMyContracts();
  const { data: activeRentals = 0 } = useActiveRentRequestCount();
  const { data: materialRequests } = useMyMaterialRequests(1, MATERIAL_PAGE_SIZE);
  const { data: pendingQuotes = 0 } = usePendingQuoteRequests();
  const { data: activeContracts = 0 } = useActiveMaterialContracts();

  const count = (n: number, tone: BadgeTone): NavCount => ({ n: Number.isFinite(n) ? n : 0, tone });
  return {
    projects: count(Array.isArray(projects) ? projects.length : 0, "info"),
    requests: count(activeRentals, "good"),
    contracts: count(Array.isArray(contracts) ? contracts.length : 0, "info"),
    materialRequests: count(materialRequests ? materialRequests.total ?? materialRequests.items.length : 0, "info"),
    quoteRequests: count(pendingQuotes, "alert"),
    materialContracts: count(activeContracts, "good"),
  };
};
