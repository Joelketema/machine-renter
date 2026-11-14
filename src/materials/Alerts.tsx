import React from "react";
import { Link } from "react-router-dom";
import { BellRing, ChevronRight, FileSignature, Inbox } from "lucide-react";
import { useActiveMaterialContracts, usePendingQuoteRequests } from "./api";
import { MATERIAL_PORTAL } from "./config";
import { useMT } from "./text";

const Card: React.FC<{
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  empty: string;
  action: string;
  n?: number;
  loading: boolean;
  urgent: boolean;
}> = ({ to, icon, title, desc, empty, action, n, loading, urgent }) => {
  const live = !loading && (n ?? 0) > 0;
  const shell = !live
    ? "border-border bg-card"
    : urgent
      ? "border-rose-500/50 bg-gradient-to-br from-rose-500/15 via-amber-500/10 to-card ring-1 ring-rose-500/30"
      : "border-emerald-500/50 bg-gradient-to-br from-emerald-500/15 to-card ring-1 ring-emerald-500/20";
  const tone = !live ? "text-muted-foreground bg-muted" : urgent ? "text-white bg-rose-600" : "text-white bg-emerald-600";
  return (
    <Link to={to} className={`group relative flex items-center gap-4 rounded-2xl border p-5 transition-colors hover:brightness-[1.03] ${shell}`}>
      <div className="relative shrink-0">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tone}`}>{icon}</div>
        {live && urgent && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
            <span className="relative inline-flex h-4 w-4 rounded-full bg-rose-600 ring-2 ring-card" />
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</p>
        <p className={`text-3xl font-extrabold leading-tight ${live ? (urgent ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400") : "text-foreground"}`}>
          {loading ? <span className="inline-block w-10 h-7 rounded bg-muted animate-pulse align-middle" /> : (n ?? 0)}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{live ? desc : empty}</p>
      </div>
      {live && (
        <span className={`hidden sm:inline-flex shrink-0 items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold text-white ${urgent ? "bg-rose-600" : "bg-emerald-600"}`}>
          {action} <ChevronRight className="w-3.5 h-3.5" />
        </span>
      )}
      <ChevronRight className={`w-4 h-4 text-muted-foreground shrink-0 ${live ? "sm:hidden" : ""}`} />
    </Link>
  );
};

/** Pending quotation requests and active material contracts, for the dashboard. */
export const MaterialAlerts: React.FC = () => {
  const m = useMT();
  const a = m.alerts;
  const pending = usePendingQuoteRequests();
  const active = useActiveMaterialContracts();
  const needsAction = (pending.data ?? 0) > 0;

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-bold text-foreground inline-flex items-center gap-2">
        <BellRing className={`w-4 h-4 ${needsAction ? "text-rose-600 animate-bounce" : "text-primary"}`} />
        {a.title}
        {!pending.isLoading && !active.isLoading && !needsAction && (active.data ?? 0) === 0 && (
          <span className="text-xs font-semibold text-muted-foreground">· {a.allClear}</span>
        )}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          to={MATERIAL_PORTAL.paths.quoteRequests}
          icon={<Inbox className="w-6 h-6" />}
          title={a.pendingTitle}
          desc={a.pendingDesc}
          empty={a.noPending}
          action={a.quoteNow}
          n={pending.data}
          loading={pending.isLoading}
          urgent
        />
        <Card
          to={MATERIAL_PORTAL.paths.quotes}
          icon={<FileSignature className="w-6 h-6" />}
          title={a.activeTitle}
          desc={a.activeDesc}
          empty={a.noActive}
          action={a.viewQuotes}
          n={active.data}
          loading={active.isLoading}
          urgent={false}
        />
      </div>
    </section>
  );
};
