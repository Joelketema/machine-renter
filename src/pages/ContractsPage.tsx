import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, AlertCircle, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ContractStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useOwnContracts } from "@/services/api/queries/useRentRequestQueries";
import { Contract } from "@/types/rentRequest";
import { contractTotal, formatDate, formatMoney } from "@/utils/requestItems";

const projectOf = (c: Contract) => c.projectName || c.request?.project?.name || "—";

export const ContractsPage: React.FC = () => {
  const { t, lang } = useLanguage();
  const c = t.contracts;
  const navigate = useNavigate();
  const { contracts, isLoading, isError, refetch } = useOwnContracts();
  const sorted = [...contracts].sort((a, b) => b.id - a.id);

  return (
    <div className="space-y-6">
      <PageHeader title={c.title} description={c.description} />

      {isLoading ? (
        <LoadingSpinner message={t.auth.register.loading} />
      ) : isError ? (
        <EmptyState
          icon={AlertCircle}
          title={c.loadError}
          description=""
          action={
            <button onClick={refetch} className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted">
              {c.retry}
            </button>
          }
        />
      ) : sorted.length === 0 ? (
        <EmptyState icon={FileText} title={c.emptyTitle} description={c.emptyDesc} />
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-3 md:hidden">
            {sorted.map((ct) => (
              <Link key={ct.id} to={`/contracts/${ct.id}`} className="block rounded-xl border border-border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">#{ct.id}</span>
                  <ContractStatusBadge status={ct.currentStatus} />
                </div>
                <p className="text-xs font-semibold text-foreground">{projectOf(ct)}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">{formatMoney(contractTotal(ct))}</span>
                  <span className="text-muted-foreground">{formatDate(ct.signedDate, lang)}</span>
                </div>
                {ct.currentStatus === "PENDING_RENTER_APPROVAL" && (
                  <p className="text-[11px] font-bold text-amber-700 dark:text-amber-400">{c.waitingYou}</p>
                )}
              </Link>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block rounded-xl border border-border bg-card overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">{c.colContract}</th>
                  <th className="py-3 px-4">{c.colProject}</th>
                  <th className="py-3 px-4">{c.colStatus}</th>
                  <th className="py-3 px-4">{c.colTotal}</th>
                  <th className="py-3 px-4">{c.colSigned}</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sorted.map((ct) => (
                  <tr key={ct.id} onClick={() => navigate(`/contracts/${ct.id}`)} className="cursor-pointer hover:bg-muted/40">
                    <td className="py-3 px-4 font-bold text-foreground">
                      #{ct.id}
                      {ct.documentNumber && <span className="block font-mono font-normal text-muted-foreground">{ct.documentNumber}</span>}
                    </td>
                    <td className="py-3 px-4 text-foreground">{projectOf(ct)}</td>
                    <td className="py-3 px-4">
                      <ContractStatusBadge status={ct.currentStatus} />
                    </td>
                    <td className="py-3 px-4 font-bold text-foreground whitespace-nowrap">{formatMoney(contractTotal(ct))}</td>
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{formatDate(ct.signedDate, lang)}</td>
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
    </div>
  );
};
