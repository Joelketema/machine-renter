import React, { useMemo, useState } from "react";
import { Check, X, Loader2, Tag } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { QuoteStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useRejectQuotation, useRequestItemQuotations, useSelectQuotation } from "@/services/api/queries/useRentRequestQueries";
import { QuoteMachine } from "@/components/requests/QuoteMachine";
import { Quotation, RentRequest } from "@/types/rentRequest";
import { canDecideQuotes, formatMoney, itemLabel } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

interface RequestQuotesProps {
  request: RentRequest;
  // A contract exists: quotes are settled.
  hasContract: boolean;
}

type Pending = { quote: Quotation; action: "accept" | "decline"; machine: string };

export const RequestQuotes: React.FC<RequestQuotesProps> = ({ request, hasContract }) => {
  const { t } = useLanguage();
  const d = t.requests.detail;
  const r = t.auth.register;
  const selectMutation = useSelectQuotation();
  const rejectMutation = useRejectQuotation();
  const [pending, setPending] = useState<Pending | null>(null);

  const items = request.items || [];
  // Quotes are made per machine line, so each line's quotes are requested by its id.
  const itemIds = useMemo(() => items.map((i) => i.id).filter((id): id is number => id != null), [items]);
  const { byItem: fetched, isLoading, isError, refetch } = useRequestItemQuotations(request.id, itemIds);
  // Cheapest first (a few quotes per line, so this is fine to redo each render).
  const byItem = new Map<number, Quotation[]>();
  fetched.forEach((list, itemId) => {
    if (list.length === 0) return;
    byItem.set(
      itemId,
      [...list].sort((a, b) => Number(a.totalQuotationPrice ?? a.quotationPrice ?? 0) - Number(b.totalQuotationPrice ?? b.quotationPrice ?? 0))
    );
  });

  const total = [...byItem.values()].reduce((n, list) => n + list.length, 0);
  const decidable = canDecideQuotes(request.lastStatus) && !hasContract;
  const busy = selectMutation.isPending || rejectMutation.isPending;

  const confirm = async () => {
    if (!pending) return;
    const { quote, action } = pending;
    try {
      if (action === "accept") {
        await selectMutation.mutateAsync({ id: quote.id, requestId: request.id });
        toast.success(d.acceptedToast);
      } else {
        await rejectMutation.mutateAsync({ id: quote.id, requestId: request.id });
        toast.success(d.declinedToast);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, d.quoteError));
    } finally {
      setPending(null);
    }
  };

  const price = (q: Quotation) => formatMoney(q.totalQuotationPrice ?? q.quotationPrice);

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Tag className="w-4 h-4 text-primary" /> {d.quotes}
        </h2>
        {total > 0 && <span className="text-xs text-muted-foreground">{d.quotesCount.replace("{n}", String(total))}</span>}
      </div>

      {isLoading ? (
        <p className="p-4 sm:px-5 text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> {r.loading}
        </p>
      ) : isError && total === 0 ? (
        <div className="p-4 sm:px-5 text-xs">
          <p className="text-muted-foreground">{d.quotesLoadError}</p>
          <button onClick={() => refetch()} className="mt-1 font-bold text-primary hover:underline">
            {d.retry}
          </button>
        </div>
      ) : total === 0 ? (
        <p className="p-4 sm:px-5 text-xs text-muted-foreground">{d.noQuotes}</p>
      ) : (
        <div className="divide-y divide-border/60">
          {items
            .filter((item) => byItem.has(item.id))
            .map((item) => {
              const { type, model } = itemLabel(item, r.anyModel);
              return (
                <div key={item.id} className="p-4 sm:px-5 space-y-2.5">
                  <p className="text-xs font-bold text-foreground">
                    {type} <span className="font-normal text-muted-foreground">• {model} • ×{item.quantity}</span>
                  </p>
                  <ul className="space-y-2">
                    {(byItem.get(item.id) || []).map((q) => (
                      <li
                        key={q.id}
                        className={`rounded-lg border p-3 ${
                          q.status === "SELECTED" || q.status === "CONTRACTED" ? "border-emerald-500/40 bg-emerald-500/5" : "border-border"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-foreground">{price(q)}</span>
                            <QuoteStatusBadge status={q.status} />
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {d.quoteN.replace("{id}", String(q.id))} • {d.unitPrice}: {formatMoney(q.quotationPrice)}
                          </p>
                          {q.remarks && <p className="text-[11px] text-muted-foreground">{q.remarks}</p>}
                        </div>
                        {decidable && q.status === "PENDING_SELECTION" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => setPending({ quote: q, action: "decline", machine: type })}
                              disabled={busy}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" /> {d.decline}
                            </button>
                            <button
                              onClick={() => setPending({ quote: q, action: "accept", machine: type })}
                              disabled={busy}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" /> {d.accept}
                            </button>
                          </div>
                        )}
                        {decidable && q.status === "SELECTED" && (
                          <button
                            onClick={() => setPending({ quote: q, action: "decline", machine: type })}
                            disabled={busy}
                            className="self-start sm:self-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/40 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" /> {d.rejectSelected}
                          </button>
                        )}
                        </div>
                        <QuoteMachine quote={q} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={confirm}
        title={pending?.action === "accept" ? d.acceptTitle : d.declineTitle}
        description={(pending?.action === "accept"
          ? d.acceptDesc
          : pending?.quote.status === "SELECTED"
          ? d.rejectSelectedDesc
          : d.declineDesc)
          .replace("{price}", pending ? price(pending.quote) : "")
          .replace("{machine}", pending?.machine || "")}
        confirmText={pending?.action === "accept" ? d.accept : pending?.quote.status === "SELECTED" ? d.rejectSelected : d.decline}
        cancelText={t.projects.cancel}
        variant={pending?.action === "accept" ? "success" : "danger"}
        isLoading={busy}
      />
    </div>
  );
};
