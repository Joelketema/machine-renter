import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ClipboardList, Plus, Search, AlertCircle, ChevronRight, X } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { RequestStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useMyRentRequests } from "@/services/api/queries/useRentRequestQueries";
import { RENT_REQUEST_STATUSES, RentRequest } from "@/types/rentRequest";
import { createdAt, formatDate, typeName } from "@/utils/requestItems";

const machineSummary = (r: RentRequest) =>
  (r.items || []).map((i) => `${i.quantity} × ${typeName(i.subClassification?.name)}`).join(", ");

export const RequestsPage: React.FC = () => {
  const { t, lang } = useLanguage();
  const s = t.requests;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const projectFilter = searchParams.get("projectId") || "";
  const { data: requests = [], isLoading, isError, refetch } = useMyRentRequests();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const sorted = useMemo(
    () =>
      [...requests].sort((a, b) =>
        String(createdAt(b.statuses) || b.id).localeCompare(String(createdAt(a.statuses) || a.id), undefined, {
          numeric: true,
        })
      ),
    [requests]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((r) => {
      if (projectFilter && String(r.project?.id) !== projectFilter) return false;
      if (status && (r.lastStatus || "DRAFT") !== status) return false;
      if (!q) return true;
      return [r.project?.name, r.purpose, machineSummary(r), String(r.id)].some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [sorted, search, status, projectFilter]);

  const filteredProjectName = projectFilter
    ? requests.find((r) => String(r.project?.id) === projectFilter)?.project?.name
    : undefined;

  const newButton = (
    <Link
      to={projectFilter ? `/requests/new?projectId=${projectFilter}` : "/requests/new"}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90"
    >
      <Plus className="w-4 h-4" />
      <span>{s.newRequest}</span>
    </Link>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={s.title} description={s.description} actions={newButton} />

      {isLoading ? (
        <LoadingSpinner message={t.auth.register.loading} />
      ) : isError ? (
        <EmptyState
          icon={AlertCircle}
          title={s.loadError}
          description=""
          action={
            <button onClick={() => refetch()} className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted">
              {s.retry}
            </button>
          }
        />
      ) : requests.length === 0 ? (
        <EmptyState icon={ClipboardList} title={s.emptyTitle} description={s.emptyDesc} action={newButton} />
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={s.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:border-primary focus:outline-none"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:border-primary focus:outline-none"
            >
              <option value="">{s.all}</option>
              {RENT_REQUEST_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t.requestStatus[st]}
                </option>
              ))}
            </select>
            {projectFilter && (
              <button
                onClick={() => setSearchParams({})}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-muted/40 text-xs font-semibold text-foreground hover:bg-muted"
              >
                {s.colProject}: {filteredProjectName || `#${projectFilter}`}
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {visible.length === 0 ? (
            <EmptyState icon={Search} title={s.emptyTitle} description="" />
          ) : (
            <>
              {/* Mobile: cards */}
              <div className="space-y-3 md:hidden">
                {visible.map((r) => (
                  <Link key={r.id} to={`/requests/${r.id}`} className="block rounded-xl border border-border bg-card p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">#{r.id}</span>
                      <RequestStatusBadge status={r.lastStatus} />
                    </div>
                    <p className="text-xs font-semibold text-foreground">{r.project?.name || s.noProject}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{machineSummary(r) || "—"}</p>
                    <p className="text-[11px] text-muted-foreground">{formatDate(createdAt(r.statuses), lang)}</p>
                  </Link>
                ))}
              </div>

              {/* Desktop: table */}
              <div className="hidden md:block rounded-xl border border-border bg-card overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">{s.colRequest}</th>
                      <th className="py-3 px-4">{s.colProject}</th>
                      <th className="py-3 px-4">{s.colMachines}</th>
                      <th className="py-3 px-4">{s.colStatus}</th>
                      <th className="py-3 px-4">{s.colCreated}</th>
                      <th className="py-3 px-4" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {visible.map((r) => (
                      <tr key={r.id} onClick={() => navigate(`/requests/${r.id}`)} className="cursor-pointer hover:bg-muted/40">
                        <td className="py-3 px-4 font-bold text-foreground">#{r.id}</td>
                        <td className="py-3 px-4 text-foreground">{r.project?.name || s.noProject}</td>
                        <td className="py-3 px-4 text-muted-foreground max-w-xs truncate">{machineSummary(r) || "—"}</td>
                        <td className="py-3 px-4">
                          <RequestStatusBadge status={r.lastStatus} />
                        </td>
                        <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{formatDate(createdAt(r.statuses), lang)}</td>
                        <td className="py-3 px-4 text-muted-foreground">
                          <ChevronRight className="w-4 h-4" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
