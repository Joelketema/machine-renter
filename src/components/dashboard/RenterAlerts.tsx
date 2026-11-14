import React from "react";
import { ClipboardList, FileSignature } from "lucide-react";
import { useActiveMaterialContracts } from "@/materials/api";
import { AlertCard, AlertsSection } from "@/materials/Alerts";
import { MATERIAL_PORTAL } from "@/materials/config";
import { useMT } from "@/materials/text";
import { useActiveRentRequestCount } from "@/services/api/queries/useRentRequestQueries";

/** Renter dashboard: active machine rental requests and active material contracts. */
export const RenterAlerts: React.FC = () => {
  const a = useMT().alerts;
  const rent = useActiveRentRequestCount();
  const contracts = useActiveMaterialContracts();
  const loaded = !rent.isLoading && !contracts.isLoading;
  return (
    <AlertsSection urgent={false} allClear={loaded && !(rent.data ?? 0) && !(contracts.data ?? 0)}>
      <AlertCard
        to="/requests"
        icon={<ClipboardList className="w-6 h-6" />}
        title={a.activeRentTitle}
        desc={a.activeRentDesc}
        empty={a.noActiveRent}
        action={a.viewRentals}
        n={rent.data}
        loading={rent.isLoading}
        tone="good"
      />
      <AlertCard
        to={MATERIAL_PORTAL.paths.contracts}
        icon={<FileSignature className="w-6 h-6" />}
        title={a.activeTitle}
        desc={a.activeDesc}
        empty={a.noActive}
        action={a.viewContracts}
        n={contracts.data}
        loading={contracts.isLoading}
        tone="good"
      />
    </AlertsSection>
  );
};
