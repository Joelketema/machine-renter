import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, X, CheckCircle2, ClipboardList, Clock } from "lucide-react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { ContractStatusBadge, RequestStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useApproveContract, useContractDetail, useMyRentRequests } from "@/services/api/queries/useRentRequestQueries";
import { contractTotal, formatDate, formatMoney, itemLabel } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

const Card: React.FC<{ title: string; children: React.ReactNode; flush?: boolean }> = ({ title, children, flush }) => (
  <div className="rounded-xl border border-border bg-card overflow-hidden">
    <div className="px-4 sm:px-5 py-3 border-b border-border">
      <h2 className="text-sm font-bold text-foreground">{title}</h2>
    </div>
    <div className={flush ? "" : "p-4 sm:p-5"}>{children}</div>
  </div>
);

const Stat: React.FC<{ label: string; value: string; hint?: string }> = ({ label, value, hint }) => (
  <div className="rounded-xl border border-border bg-card p-4">
    <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
    <p className="text-base sm:text-lg font-bold text-foreground mt-0.5">{value}</p>
    {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
  </div>
);

// "HOLIDAY_DISCOUNT" -> "Holiday Discount"
const ruleName = (name?: string | null) =>
  (name || "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const ContractDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useLanguage();
  const d = t.contracts.detail;
  const r = t.auth.register;
  const { data: contract, isLoading, isError } = useContractDetail(id);
  const { data: requests = [], isLoading: isLoadingRequests } = useMyRentRequests();
  const approveMutation = useApproveContract();
  const [isApproveOpen, setIsApproveOpen] = useState(false);

  if (isLoading || isLoadingRequests) return <LoadingSpinner message={r.loading} />;

  // Only show contracts for the renter's own requests.
  const isOwn = Boolean(contract?.request?.id && requests.some((rq) => rq.id === contract.request?.id));

  if (isError || !contract || !isOwn) {
    return (
      <div className="space-y-4">
        <Link to="/contracts" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" /> {d.back}
        </Link>
        <EmptyState icon={X} title={d.notFound} description={d.notFoundDesc} />
      </div>
    );
  }

  const total = contractTotal(contract);
  const items = contract.items || [];
  const payments = contract.paymentOrders || [];
  const rules = contract.pricing?.appliedRule || [];
  const waitingForRenter = contract.currentStatus === "PENDING_RENTER_APPROVAL";

  const approve = async () => {
    try {
      await approveMutation.mutateAsync(contract.id);
      toast.success(d.approvedToast);
    } catch (err) {
      toast.error(extractErrorMessage(err, d.approveError));
    } finally {
      setIsApproveOpen(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <Link to="/contracts" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-3.5 h-3.5" /> {d.back}
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-border">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">{d.title.replace("{id}", String(contract.id))}</h1>
            <ContractStatusBadge status={contract.currentStatus} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {contract.projectName || contract.request?.project?.name || "—"}
          </p>
        </div>
      </div>

      {waitingForRenter && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
          <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Clock className="w-4 h-4 text-amber-600" /> {d.waitingYou}
          </p>
          <button
            onClick={() => setIsApproveOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
          >
            <CheckCircle2 className="w-4 h-4" /> {d.approve}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label={d.total} value={formatMoney(total)} hint={contract.finalPriceSet ? undefined : d.priceNotSet} />
        <Stat label={d.quoted} value={formatMoney(contract.totalQuotationPrice)} />
        <Stat label={d.paid} value={formatMoney(contract.totalPaidInvoice)} />
        <Stat label={d.pending} value={formatMoney(contract.totalPendingInvoice)} />
      </div>

      <Card title={d.details}>
        <dl className="space-y-2.5 text-xs">
          {[
            [d.document, contract.documentNumber || "—"],
            [d.signed, formatDate(contract.signedDate, lang)],
            [d.description, contract.contractDescription || "—"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col sm:flex-row sm:gap-3">
              <dt className="sm:w-36 shrink-0 font-semibold text-muted-foreground">{label}</dt>
              <dd className="text-foreground whitespace-pre-wrap">{value}</dd>
            </div>
          ))}
          {contract.request && (
            <div className="flex flex-col sm:flex-row sm:gap-3">
              <dt className="sm:w-36 shrink-0 font-semibold text-muted-foreground">{d.request}</dt>
              <dd className="flex items-center gap-2">
                <Link to={`/requests/${contract.request.id}`} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
                  <ClipboardList className="w-3.5 h-3.5" /> #{contract.request.id}
                </Link>
                <RequestStatusBadge status={contract.request.lastStatus} />
              </dd>
            </div>
          )}
        </dl>
      </Card>

      <Card title={`${d.machines} (${items.length})`} flush>
        <ul className="divide-y divide-border/60">
          {items.map((ci) => {
            const item = ci.item || ci.quotation?.requestItem;
            const label = item ? itemLabel(item, r.anyModel) : { type: "—", model: "" };
            return (
              <li key={ci.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">{label.type}</p>
                  <p className="text-xs text-muted-foreground">{label.model}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs sm:w-80">
                  <div>
                    <p className="text-[11px] text-muted-foreground">{d.quantity}</p>
                    <p className="font-bold text-foreground">{item?.quantity ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">{d.unitPrice}</p>
                    <p className="font-semibold text-foreground whitespace-nowrap">{formatMoney(ci.quotation?.quotationPrice)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">{d.lineTotal}</p>
                    <p className="font-bold text-foreground whitespace-nowrap">{formatMoney(ci.quotation?.totalQuotationPrice)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      {contract.pricing && (
        <Card title={d.priceBreakdown}>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">{d.original}</span>
              <span className="font-semibold text-foreground">{formatMoney(contract.pricing.originalAmount)}</span>
            </div>
            {rules.map((rule, i) => {
              const amount = Number(rule.appliedAmount || 0);
              return (
                <div key={i} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{ruleName(rule.rule?.name) || rule.rule?.code}</span>
                  <span className="font-semibold text-foreground whitespace-nowrap">
                    {amount < 0 ? "−" : "+"} {formatMoney(Math.abs(amount))}
                  </span>
                </div>
              );
            })}
            <div className="flex justify-between gap-4 pt-2 border-t border-border">
              <span className="font-bold text-foreground">{d.final}</span>
              <span className="font-bold text-foreground">{formatMoney(contract.pricing.finalAmount)}</span>
            </div>
          </div>
        </Card>
      )}

      <Card title={d.payments} flush>
        {payments.length === 0 ? (
          <p className="p-4 sm:px-5 text-xs text-muted-foreground">{d.noPayments}</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {payments.map((p) => (
              <li key={p.id} className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-foreground">{formatMoney(p.dueAmount)}</p>
                  <p className="text-muted-foreground">
                    {(p.paymentType || "").replace(/_/g, " ")} • {formatDate(p.paymentDate, lang)}
                  </p>
                  {p.remark && <p className="text-muted-foreground">{p.remark}</p>}
                </div>
                <ContractStatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmationModal
        isOpen={isApproveOpen}
        onClose={() => setIsApproveOpen(false)}
        onConfirm={approve}
        title={d.approveTitle}
        description={d.approveDesc.replace("{price}", formatMoney(total))}
        confirmText={d.approve}
        cancelText={t.projects.cancel}
        variant="success"
        isLoading={approveMutation.isPending}
      />
    </div>
  );
};
