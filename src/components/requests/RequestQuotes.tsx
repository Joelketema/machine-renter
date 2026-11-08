import React, { useMemo, useState } from "react";
import { Check, X, Loader2, Tag } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { QuoteStatusBadge } from "@/components/requests/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import { useRejectQuotation, useRequestQuotations, useSelectQuotation } from "@/services/api/queries/useRentRequestQueries";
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
  const { data: quotes = [], isLoading } = useRequestQuotations(request.id);
  const selectMutation = useSelectQuotation();
  const rejectMutation = useRejectQuotation();
  const [pending, setPending] = useState<Pending | null>(null);

  const items = request.items || [];
  // Only quotes for this request's own machines (the API has returned others' quotes before).
  const byItem = useMemo(() => {
    const ids = new Set(items.map((i) => i.id));
    const map = new Map<number, Quotation[]>();
    quotes.forEach((q) => {
      const itemId = q.requestItem?.id;
      if (!itemId || !ids.has(itemId)) return;
      map.set(itemId, [...(map.get(itemId) || []), q]);
    });
    map.forEach((list) => list.sort((a, b) => Number(a.totalQuotationPrice ?? a.quotationPrice ?? 0) - Number(b.totalQuotationPrice ?? b.quotationPrice ?? 0)));
    return map;
  }, [quotes, items]);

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
                        className={`rounded-lg border p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 ${
                          q.status === "SELECTED" || q.status === "CONTRACTED" ? "border-emerald-500/40 bg-emerald-500/5" : "border-border"
                        }`}
                      >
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
        description={(pending?.action === "accept" ? d.acceptDesc : d.declineDesc)
          .replace("{price}", pending ? price(pending.quote) : "")
          .replace("{machine}", pending?.machine || "")}
        confirmText={pending?.action === "accept" ? d.accept : d.decline}
        cancelText={t.projects.cancel}
        variant={pending?.action === "accept" ? "success" : "danger"}
        isLoading={busy}
      />
    </div>
  );
};
