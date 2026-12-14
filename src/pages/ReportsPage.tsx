import React, { useMemo, useState } from "react";
import {
  BarChart3,
  AlertCircle,
  Search,
  ArrowUpDown,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ContractStatusBadge, RequestStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useMyProjects, useMyRentRequests, useOwnContracts } from "@/services/api/queries/useRentRequestQueries";
import { useContractStatusReport, useRequestStatusReport } from "@/services/api/queries/useReportQueries";
import { StatusReportItem } from "@/services/report/reportService";
import { contractTotal, formatMoney } from "@/utils/requestItems";

const DONE = new Set(["COMPLETED", "CANCELLED", "REJECTED", "RETURNED"]);
const PAGE_SIZE = 10;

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

const formatDateTime = (value?: string | null, lang = "en") => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  const locale = lang === "am" ? "am-ET" : lang === "zh" ? "zh-CN" : "en-GB";
  return d.toLocaleString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

type ReportTab = "requests" | "contracts";

export const ReportsPage: React.FC = () => {
  const { t, lang } = useLanguage();
  const s = t.reports;

  // Overview summary queries
  const requestsQuery = useMyRentRequests();
  const projectsQuery = useMyProjects();
  const { contracts, isLoading: isLoadingContracts, isError: contractsError } = useOwnContracts();

  // Status report state
  const [activeTab, setActiveTab] = useState<ReportTab>("requests");
  const [pageNumber, setPageNumber] = useState(0);
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");

  const queryParams = useMemo(
    () => ({
      pageNumber,
      pageSize: PAGE_SIZE,
      sortDirection,
      keyword,
    }),
    [pageNumber, sortDirection, keyword]
  );

  const reqReportQuery = useRequestStatusReport(
    activeTab === "requests" ? queryParams : { pageNumber: 0, pageSize: PAGE_SIZE, sortDirection: "DESC", keyword: "" }
  );
  const conReportQuery = useContractStatusReport(
    activeTab === "contracts" ? queryParams : { pageNumber: 0, pageSize: PAGE_SIZE, sortDirection: "DESC", keyword: "" }
  );

  const activeReport = activeTab === "requests" ? reqReportQuery : conReportQuery;
  const reportRows: StatusReportItem[] = activeReport.data?.result || [];
  const totalElements = activeReport.data?.apiPageRequest?.totalElements ?? reportRows.length;
  const effectivePageSize = activeReport.data?.apiPageRequest?.pageSize || PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(totalElements / effectivePageSize));

  const maxRowCount = useMemo(
    () => Math.max(1, ...reportRows.map((r) => Number(r.count) || 0)),
    [reportRows]
  );
  const pageCountSum = useMemo(
    () => reportRows.reduce((sum, r) => sum + (Number(r.count) || 0), 0),
    [reportRows]
  );
  const latestReportedAt = useMemo(() => {
    const timestamps = reportRows
      .map((r) => r.reportedDateTime)
      .filter(Boolean)
      .sort()
      .reverse();
    return timestamps[0] || null;
  }, [reportRows]);

  const requests = requestsQuery.data || [];
  const projects = projectsQuery.data || [];
  const isOverviewLoading = requestsQuery.isLoading || projectsQuery.isLoading || isLoadingContracts;
  const isOverviewError = requestsQuery.isError || projectsQuery.isError || contractsError;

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

  const handleTabChange = (tab: ReportTab) => {
    setActiveTab(tab);
    setPageNumber(0);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPageNumber(0);
    setKeyword(searchInput.trim());
  };

  const toggleSort = () => {
    setPageNumber(0);
    setSortDirection((prev) => (prev === "DESC" ? "ASC" : "DESC"));
  };

  if (isOverviewLoading && activeReport.isLoading) {
    return <LoadingSpinner message={t.auth.register.loading} />;
  }

  const hasAnyOverview = requests.length > 0 || projects.length > 0 || contracts.length > 0;
  const hasAnyStatusReport =
    (reqReportQuery.data?.result?.length ?? 0) > 0 ||
    (conReportQuery.data?.result?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      <PageHeader title={s.title} description={s.description} />

      {/* Status Reports from /reports/request/statuses & /reports/contract/statuses */}
      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-foreground">{s.statusReportsTitle}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{s.statusReportsDesc}</p>
            </div>

            {/* Segmented Tabs */}
            <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleTabChange("requests")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "requests"
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>{s.requestStatusTab}</span>
                {typeof reqReportQuery.data?.apiPageRequest?.totalElements === "number" && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                      activeTab === "requests"
                        ? "bg-white/20 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {reqReportQuery.data.apiPageRequest.totalElements}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("contracts")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "contracts"
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{s.contractStatusTab}</span>
                {typeof conReportQuery.data?.apiPageRequest?.totalElements === "number" && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                      activeTab === "contracts"
                        ? "bg-white/20 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {conReportQuery.data.apiPageRequest.totalElements}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search, Sort & Refresh Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearchInput(next);
                  if (!next.trim() && keyword) {
                    setPageNumber(0);
                    setKeyword("");
                  }
                }}
                placeholder={s.searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-muted/50 border border-border focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground"
              />
            </form>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSort}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
                <span>{sortDirection === "DESC" ? s.sortNewest : s.sortOldest}</span>
              </button>

              <button
                type="button"
                onClick={() => void activeReport.refetch()}
                disabled={activeReport.isFetching}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${activeReport.isFetching ? "animate-spin" : ""}`} />
                <span>{t.common.refresh}</span>
              </button>
            </div>
          </div>

          {/* Mini summary bar when rows are present */}
          {reportRows.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              <Stat label={s.totalCount} value={pageCountSum} tone="text-primary" />
              <Stat label={s.colStatus} value={reportRows.length} />
              <div className="col-span-2 sm:col-span-1 p-3 rounded-lg bg-muted/30 border border-border">
                <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{s.latestReported}</span>
                </p>
                <p className="text-xs sm:text-sm font-bold mt-1 text-foreground truncate">
                  {formatDateTime(latestReportedAt, lang)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Table Body */}
        {activeReport.isLoading ? (
          <div className="p-8">
            <LoadingSpinner message={t.common.loading} />
          </div>
        ) : activeReport.isError ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-7 h-7 text-rose-500 mx-auto" />
            <p className="text-sm font-semibold text-foreground">{s.statusLoadError}</p>
            <button
              type="button"
              onClick={() => void activeReport.refetch()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              {s.retry}
            </button>
          </div>
        ) : reportRows.length === 0 ? (
          <div className="p-8 text-center">
            <BarChart3 className="w-7 h-7 text-muted-foreground/60 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">{s.noStatusReports}</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-2.5 px-4 sm:px-5">{s.colStatus}</th>
                    <th className="py-2.5 px-4 sm:px-5 w-48">{s.colCount}</th>
                    <th className="py-2.5 px-4 sm:px-5 text-right">{s.colReportedAt}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {reportRows.map((row, idx) => {
                    const count = Number(row.count) || 0;
                    const pct = Math.max(4, Math.round((count / maxRowCount) * 100));
                    return (
                      <tr key={`${row.id}-${row.status}-${idx}`} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 sm:px-5">
                          {activeTab === "requests" ? (
                            <RequestStatusBadge status={row.status} />
                          ) : (
                            <ContractStatusBadge status={row.status} />
                          )}
                        </td>
                        <td className="py-3 px-4 sm:px-5">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-foreground tabular-nums min-w-[2rem]">
                              {count.toLocaleString()}
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden max-w-[120px]">
                              <div
                                className="h-full rounded-full bg-primary/80 transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 sm:px-5 text-right text-muted-foreground whitespace-nowrap">
                          {formatDateTime(row.reportedDateTime, lang)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-5 py-3 border-t border-border bg-muted/20 text-xs text-muted-foreground">
              <span>{s.totalRecords.replace("{n}", String(totalElements))}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPageNumber((p) => Math.max(0, p - 1))}
                  disabled={pageNumber === 0 || activeReport.isFetching}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-foreground font-semibold disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{s.previous}</span>
                </button>
                <span className="font-medium text-foreground px-1">
                  {s.pageOf
                    .replace("{page}", String(pageNumber + 1))
                    .replace("{total}", String(totalPages))}
                </span>
                <button
                  type="button"
                  onClick={() => setPageNumber((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={pageNumber + 1 >= totalPages || activeReport.isFetching}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-foreground font-semibold disabled:opacity-40 transition-colors"
                >
                  <span>{s.next}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Live Overview Summaries */}
      {isOverviewError ? (
        <EmptyState icon={AlertCircle} title={s.loadError} description="" />
      ) : !hasAnyOverview && !hasAnyStatusReport ? (
        <EmptyState icon={BarChart3} title={s.emptyTitle} description={s.emptyDesc} />
      ) : hasAnyOverview ? (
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
      ) : null}
    </div>
  );
};
