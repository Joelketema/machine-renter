import React, { useMemo } from "react";
import { BarChart3, AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ContractStatusBadge, RequestStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useMyProjects, useMyRentRequests, useOwnContracts } from "@/services/api/queries/useRentRequestQueries";
import { contractTotal, formatMoney } from "@/utils/requestItems";

// Built from the renter's own requests and contracts. The reports/* endpoints return
// platform-wide history, not per-renter totals.

const DONE = new Set(["COMPLETED", "CANCELLED", "REJECTED", "RETURNED"]);

const Stat: React.FC<{ label: string; value: string | number; tone?: string }> = ({ label, value, tone }) => (
  <div className="p-3 rounded-lg bg-muted/30 border border-border">
    <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
    <p className={`text-lg sm:text-xl font-bold mt-0.5 ${tone || "text-foreground"}`}>{value}</p>
  </div>
);

const countBy = <T,>(list: T[], key: (x: T) => string) => {
  const map = new Map<string, number>();
  list.forEach((x) => map.set(key(x), (map.get(key(x)) || 0) + 1));
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
};

export const ReportsPage: React.FC = () => {
  const { t } = useLanguage();
  const s = t.reports;
  const requestsQuery = useMyRentRequests();
  const projectsQuery = useMyProjects();
  const { contracts, isLoading: isLoadingContracts, isError: contractsError } = useOwnContracts();

  const requests = requestsQuery.data || [];
  const projects = projectsQuery.data || [];
  const isLoading = requestsQuery.isLoading || projectsQuery.isLoading || isLoadingContracts;
  const isError = requestsQuery.isError || projectsQuery.isError || contractsError;

  const stats = useMemo(() => {
    const status = (st?: string | null) => st || "DRAFT";
    return {
      inProgress: requests.filter((r) => !DONE.has(status(r.lastStatus))).length,
      waitingQuotes: requests.filter((r) => status(r.lastStatus) === "QUOTATION_PENDING").length,
      machines: requests
        .filter((r) => !["CANCELLED", "REJECTED"].includes(status(r.lastStatus)))
        .reduce((n, r) => n + (r.items || []).reduce((m, i) => m + (i.quantity || 0), 0), 0),
      requestsByStatus: countBy(requests, (r) => status(r.lastStatus)),
      contractValue: contracts
        .filter((c) => c.currentStatus !== "CANCELLED")
        .reduce((n, c) => n + Number(contractTotal(c) || 0), 0),
      paid: contracts.reduce((n, c) => n + Number(c.totalPaidInvoice || 0), 0),
      pending: contracts.reduce((n, c) => n + Number(c.totalPendingInvoice || 0), 0),
      contractsByStatus: countBy(contracts, (c) => c.currentStatus || "CREATED"),
      activeProjects: projects.filter((p) => !p.completed).length,
      completedProjects: projects.filter((p) => p.completed).length,
    };
  }, [requests, contracts, projects]);

  if (isLoading) return <LoadingSpinner message={t.auth.register.loading} />;

  return (
    <div className="space-y-6">
      <PageHeader title={s.title} description={s.description} />

      {isError ? (
        <EmptyState icon={AlertCircle} title={s.loadError} description="" />
      ) : requests.length === 0 && projects.length === 0 ? (
        <EmptyState icon={BarChart3} title={s.emptyTitle} description={s.emptyDesc} />
      ) : (
        <>
          <section className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground">{s.requestsTitle}</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat label={s.totalRequests} value={requests.length} />
              <Stat label={s.inProgress} value={stats.inProgress} tone="text-sky-600 dark:text-sky-400" />
              <Stat label={s.waitingQuotes} value={stats.waitingQuotes} tone="text-amber-600 dark:text-amber-400" />
              <Stat label={s.machinesRequested} value={stats.machines} />
            </div>
            {stats.requestsByStatus.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{s.byStatus}</p>
                <div className="flex flex-wrap gap-2">
                  {stats.requestsByStatus.map(([st, n]) => (
                    <span key={st} className="inline-flex items-center gap-1.5 text-xs text-foreground">
                      <RequestStatusBadge status={st} /> <span className="font-bold">{n}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground">{s.contractsTitle}</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat label={s.totalContracts} value={contracts.length} />
              <Stat label={s.contractValue} value={formatMoney(stats.contractValue)} />
              <Stat label={s.paid} value={formatMoney(stats.paid)} tone="text-emerald-600 dark:text-emerald-400" />
              <Stat label={s.pending} value={formatMoney(stats.pending)} tone="text-amber-600 dark:text-amber-400" />
            </div>
            {stats.contractsByStatus.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{s.byStatus}</p>
                <div className="flex flex-wrap gap-2">
                  {stats.contractsByStatus.map(([st, n]) => (
                    <span key={st} className="inline-flex items-center gap-1.5 text-xs text-foreground">
                      <ContractStatusBadge status={st} /> <span className="font-bold">{n}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground">{s.projectsTitle}</h2>
            <div className="grid grid-cols-2 gap-3">
              <Stat label={s.activeProjects} value={stats.activeProjects} tone="text-emerald-600 dark:text-emerald-400" />
              <Stat label={s.completedProjects} value={stats.completedProjects} />
            </div>
          </section>
        </>
      )}
    </div>
  );
};
