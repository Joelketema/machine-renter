import React from "react";
import { Link } from "react-router-dom";
import { BellRing, ChevronRight, FileSignature, Inbox } from "lucide-react";
import { useActiveMaterialContracts, usePendingQuoteRequests } from "./api";
import { MATERIAL_PORTAL } from "./config";
import { useMT } from "./text";

/** Big dashboard count card. "alert" = needs action (red), "good" = running fine (green). Both pulse while the count is above 0. */
export const AlertCard: React.FC<{
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  empty: string;
  action: string;
  n?: number;
  loading: boolean;
  tone: "alert" | "good";
}> = ({ to, icon, title, desc, empty, action, n, loading, tone }) => {
  const live = !loading && (n ?? 0) > 0;
  const alert = tone === "alert";
  const shell = !live
    ? "border-border bg-card"
    : alert
      ? "border-rose-500/50 bg-gradient-to-br from-rose-500/15 via-amber-500/10 to-card ring-1 ring-rose-500/30"
      : "border-emerald-500/50 bg-gradient-to-br from-emerald-500/15 to-card ring-1 ring-emerald-500/20";
  const solid = alert ? "bg-rose-600" : "bg-emerald-600";
  const ping = alert ? "bg-rose-500" : "bg-emerald-500";
  return (
    <Link to={to} className={`group relative flex items-center gap-4 rounded-2xl border p-5 transition-colors hover:brightness-[1.03] ${shell}`}>
      <div className="relative shrink-0">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${live ? `text-white ${solid}` : "text-muted-foreground bg-muted"}`}>{icon}</div>
        {live && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className={`absolute inline-flex h-full w-full rounded-full ${ping} opacity-75 animate-ping`} />
            <span className={`relative inline-flex h-4 w-4 rounded-full ${solid} ring-2 ring-card`} />
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</p>
        <p
          className={`text-3xl font-extrabold leading-tight ${
            live ? (alert ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400") : "text-foreground"
          }`}
        >
          {loading ? <span className="inline-block w-10 h-7 rounded bg-muted animate-pulse align-middle" /> : (n ?? 0)}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{live ? desc : empty}</p>
      </div>
      {live && (
        <span className={`hidden sm:inline-flex shrink-0 items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold text-white ${solid}`}>
          {action} <ChevronRight className="w-3.5 h-3.5" />
        </span>
      )}
      <ChevronRight className={`w-4 h-4 text-muted-foreground shrink-0 ${live ? "sm:hidden" : ""}`} />
    </Link>
  );
};

/** "Needs your attention" heading over a row of AlertCards. */
export const AlertsSection: React.FC<{ urgent: boolean; allClear: boolean; children: React.ReactNode }> = ({ urgent, allClear, children }) => {
  const a = useMT().alerts;
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-bold text-foreground inline-flex items-center gap-2">
        <BellRing className={`w-4 h-4 ${urgent ? "text-rose-600 animate-bounce" : "text-primary"}`} />
        {a.title}
        {allClear && <span className="text-xs font-semibold text-muted-foreground">· {a.allClear}</span>}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
};

/** Supplier dashboard: pending quotation requests and active material contracts. */
export const MaterialAlerts: React.FC = () => {
  const a = useMT().alerts;
  const pending = usePendingQuoteRequests();
  const active = useActiveMaterialContracts();
  const loaded = !pending.isLoading && !active.isLoading;
  return (
    <AlertsSection urgent={(pending.data ?? 0) > 0} allClear={loaded && !(pending.data ?? 0) && !(active.data ?? 0)}>
      <AlertCard
        to={MATERIAL_PORTAL.paths.quoteRequests}
        icon={<Inbox className="w-6 h-6" />}
        title={a.pendingTitle}
        desc={a.pendingDesc}
        empty={a.noPending}
        action={a.quoteNow}
        n={pending.data}
        loading={pending.isLoading}
        tone="alert"
      />
      <AlertCard
        to={MATERIAL_PORTAL.paths.contracts}
        icon={<FileSignature className="w-6 h-6" />}
        title={a.activeTitle}
        desc={a.activeDesc}
        empty={a.noActive}
        action={a.viewContracts}
        n={active.data}
        loading={active.isLoading}
        tone="good"
      />
    </AlertsSection>
  );
};
