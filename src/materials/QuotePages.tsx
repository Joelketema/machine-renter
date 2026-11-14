import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileSignature, Inbox, Loader2, Lock, Pencil, Plus, RefreshCw, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import {
  MContract,
  MQuote,
  MQuoteRequest,
  latestStatus,
  useCreateMaterialQuote,
  useDeleteMaterialQuote,
  useMaterialQuoteDetail,
  useMaterialQuotes,
  usePendingQuoteRequests,
  useQuoteRequestDetail,
  useQuoteRequests,
  useUpdateMaterialQuotePrice,
} from "./api";
import { MATERIAL_PORTAL } from "./config";
import { RequestSummary } from "./RequestPages";
import { fill, useMT } from "./text";
import {
  ContractStatusPill,
  DetailState,
  Info,
  MaterialTabs,
  Modal,
  Pager,
  Pill,
  Section,
  btnDanger,
  btnPrimary,
  btnSecondary,
  dateTime,
  enumText,
  fieldClass,
  money,
  qtyText,
  serverMessage,
  usePlaceText, MaterialName
} from "./ui";

const PAGE_SIZE = 20;
const P = MATERIAL_PORTAL.paths;

const ListShell: React.FC<{
  isLoading: boolean;
  isError: boolean;
  empty: boolean;
  emptyText: string;
  errorText: string;
  icon: React.ReactNode;
  onRetry: () => void;
  children: React.ReactNode;
}> = ({ isLoading, isError, empty, emptyText, errorText, icon, onRetry, children }) => {
  const m = useMT();
  if (isLoading)
    return (
      <div className="p-4 space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  if (isError)
    return (
      <div className="p-6 text-center text-xs">
        <p className="font-semibold text-foreground">{errorText}</p>
        <button onClick={onRetry} className="mt-1 font-bold text-primary hover:underline">
          {m.common.retry}
        </button>
      </div>
    );
  if (empty)
    return (
      <div className="py-12 text-center text-xs text-muted-foreground">
        {icon}
        <p className="font-semibold text-foreground">{emptyText}</p>
      </div>
    );
  return <>{children}</>;
};

const RespondedPill: React.FC<{ qr: MQuoteRequest }> = ({ qr }) => {
  const m = useMT();
  return qr.responded || qr.quotation ? <Pill text={m.quoteRequests.answered} tone="good" /> : <Pill text={m.quoteRequests.waiting} tone="wait" />;
};

/* ---------- Quotation requests ---------- */

export const QuotationRequestsPage: React.FC = () => {
  const m = useMT();
  const navigate = useNavigate();
  const place = usePlaceText();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isFetching, refetch } = useQuoteRequests(page, PAGE_SIZE);
  const pending = usePendingQuoteRequests();
  const rows = data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={m.quoteRequests.title}
        description={m.quoteRequests.subtitle}
        badge={
          pending.data !== undefined ? (
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                pending.data > 0 ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30" : "bg-muted text-muted-foreground border-border"
              }`}
            >
              {pending.data > 0 ? fill(m.quoteRequests.pending, { n: pending.data }) : m.quoteRequests.noPending}
            </span>
          ) : undefined
        }
        actions={
          <button onClick={() => (refetch(), pending.refetch())} disabled={isFetching} className={btnSecondary}>
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {m.common.refresh}
          </button>
        }
      />
      <MaterialTabs />
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <ListShell
          isLoading={isLoading}
          isError={isError}
          empty={rows.length === 0}
          emptyText={m.quoteRequests.empty}
          errorText={m.quoteRequests.loadError}
          icon={<Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />}
          onRetry={() => refetch()}
        >
          <ul className="divide-y divide-border/60">
            {rows.map((qr) => (
              <li key={qr.id}>
                <button
                  onClick={() => navigate(`${P.quoteRequests}/${qr.id}`)}
                  className="w-full text-left grid grid-cols-[auto_1fr_auto] sm:grid-cols-[4rem_1.6fr_1fr_1.6fr_auto] gap-x-3 gap-y-1 items-center px-4 py-3 text-xs hover:bg-muted/40"
                >
                  <span className="font-bold text-foreground">#{qr.id}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-foreground truncate"><MaterialName name={qr.request?.subCategory?.name} fallback="—" /></span>
                    <span className="block text-[11px] text-muted-foreground truncate">
                      {[qr.request?.brand?.name, qr.request?.id ? `${m.common.request} #${qr.request.id}` : ""].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="sm:hidden justify-self-end">
                    <RespondedPill qr={qr} />
                  </span>
                  <span className="col-start-2 sm:col-start-auto font-semibold text-foreground">{qtyText(qr.request)}</span>
                  <span className="col-start-2 sm:col-start-auto text-muted-foreground truncate">{place(qr.request) || "—"}</span>
                  <span className="hidden sm:block justify-self-end">
                    <RespondedPill qr={qr} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </ListShell>
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total} hasMore={data?.hasMore} busy={isFetching} setPage={setPage} />
      </div>
    </div>
  );
};

export const QuotationRequestDetailPage: React.FC = () => {
  const m = useMT();
  const c = m.common;
  const { id: rawId } = useParams();
  const id = Number(rawId) || null;
  const navigate = useNavigate();
  const { data: qr, isLoading, isError, isFetching, refetch } = useQuoteRequestDetail(id);
  const [quoting, setQuoting] = useState(false);

  if (!id) return <p className="text-sm text-muted-foreground">{c.invalidId}</p>;
  const quote = qr?.quotation;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={P.quoteRequests} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5" /> {m.quoteRequests.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h1 className="text-xl font-black text-foreground">{fill(m.quoteRequests.detailTitle, { id })}</h1>
            {qr && <RespondedPill qr={qr} />}
          </div>
        </div>
        {qr && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => refetch()} disabled={isFetching} className={btnSecondary}>
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {c.refresh}
            </button>
            {quote ? (
              <Link to={`${P.quotes}/${quote.id}`} className={`${btnSecondary} border-primary/40 text-primary`}>
                <Tag className="w-3.5 h-3.5" /> {fill(m.quoteRequests.openQuote, { id: quote.id })}
              </Link>
            ) : (
              <button onClick={() => setQuoting(true)} disabled={!qr.request?.id} className={btnPrimary}>
                <Plus className="w-3.5 h-3.5" /> {m.quoteRequests.createQuote}
              </button>
            )}
          </div>
        )}
      </div>

      {!qr ? (
        <DetailState isLoading={isLoading} isError={isError} onRetry={() => refetch()} />
      ) : (
        <>
          {quote && (
            <Section title={m.quoteRequests.yourQuote} icon={<Tag className="w-4 h-4 text-primary" />}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Info label={c.unitPrice}>{money(quote.pricePerUnit)}</Info>
                <Info label={c.total}>{money(quote.totalPrice)}</Info>
                <Info label={c.respondedOn}>{dateTime(quote.respondedDate || qr.respondedDate)}</Info>
                <Info label={c.selected}>{quote.selected ? c.yes : c.no}</Info>
              </div>
              {quote.remark && <Info label={c.remark}>{quote.remark}</Info>}
            </Section>
          )}
          <RequestSummary request={qr.request} />
        </>
      )}

      {quoting && qr?.request && (
        <CreateQuoteModal
          qr={qr}
          onClose={() => setQuoting(false)}
          onCreated={(qid) => (qid ? navigate(`${P.quotes}/${qid}`) : refetch())}
        />
      )}
    </div>
  );
};

/** POST material/request/quotation/create {requestId, pricePerUnit, remark}. */
const CreateQuoteModal: React.FC<{ qr: MQuoteRequest; onClose: () => void; onCreated: (id?: number) => void }> = ({ qr, onClose, onCreated }) => {
  const m = useMT();
  const c = m.common;
  const create = useCreateMaterialQuote();
  const [price, setPrice] = useState("");
  const [remark, setRemark] = useState("");
  const r = qr.request!;
  const qty = Number(r.quantity) || 0;
  const value = Number(price);
  const valid = price.trim() !== "" && Number.isFinite(value) && value > 0;

  const submit = async () => {
    if (!valid) return toast.error(c.priceInvalid);
    try {
      const created = await create.mutateAsync({ requestId: r.id, pricePerUnit: value, remark: remark.trim() || undefined });
      toast.success(m.quoteRequests.created);
      onClose();
      onCreated(created?.id);
    } catch (err) {
      toast.error(serverMessage(err, m.quoteRequests.createError));
    }
  };

  return (
    <Modal
      title={m.quoteRequests.createTitle}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className={btnSecondary}>
            {c.cancel}
          </button>
          <button onClick={submit} disabled={create.isPending} className={btnPrimary}>
            {create.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />} {m.quoteRequests.createSubmit}
          </button>
        </>
      }
    >
      <p className="text-muted-foreground">
        <MaterialName name={r.subCategory?.name} fallback={c.material} />
        {qty ? ` · ${qtyText(r)}` : ""}
      </p>
      <label className="space-y-1 block">
        <span className="font-semibold text-foreground">
          {c.unitPrice} (ETB){r.unit ? ` — ${fill(c.perUnit, { unit: enumText(r.unit) })}` : ""}
        </span>
        <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" autoFocus className={fieldClass} />
        {valid && qty > 0 && <span className="block text-[11px] text-muted-foreground">{fill(c.approxTotal, { amount: money(value * qty) })}</span>}
      </label>
      <label className="space-y-1 block">
        <span className="font-semibold text-foreground">{c.remarkOptional}</span>
        <textarea value={remark} onChange={(e) => setRemark(e.target.value)} rows={3} className={fieldClass} />
      </label>
    </Modal>
  );
};

/* ---------- Quotations ---------- */

const SelectedPill: React.FC<{ q: MQuote }> = ({ q }) => {
  const m = useMT();
  return q.selected ? <Pill text={m.common.selected} tone="good" /> : <Pill text={m.quotes.notSelected} tone="muted" />;
};

export const MaterialQuotationsPage: React.FC = () => {
  const m = useMT();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isFetching, refetch } = useMaterialQuotes(page, PAGE_SIZE);
  const rows = data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={m.quotes.title}
        description={m.quotes.subtitle}
        actions={
          <button onClick={() => refetch()} disabled={isFetching} className={btnSecondary}>
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {m.common.refresh}
          </button>
        }
      />
      <MaterialTabs />
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <ListShell
          isLoading={isLoading}
          isError={isError}
          empty={rows.length === 0}
          emptyText={m.quotes.empty}
          errorText={m.quotes.loadError}
          icon={<Tag className="w-8 h-8 mx-auto mb-2 opacity-40" />}
          onRetry={() => refetch()}
        >
          <ul className="divide-y divide-border/60">
            {rows.map((q) => (
              <li key={q.id}>
                <button
                  onClick={() => navigate(`${P.quotes}/${q.id}`)}
                  className="w-full text-left grid grid-cols-[auto_1fr_auto] sm:grid-cols-[4rem_1.6fr_1fr_1fr_auto] gap-x-3 gap-y-1 items-center px-4 py-3 text-xs hover:bg-muted/40"
                >
                  <span className="font-bold text-foreground">#{q.id}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-foreground truncate"><MaterialName name={q.request?.subCategory?.name} fallback="—" /></span>
                    <span className="block text-[11px] text-muted-foreground truncate">
                      {[qtyText(q.request), q.request?.id ? `${m.common.request} #${q.request.id}` : ""].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="sm:hidden justify-self-end">
                    <SelectedPill q={q} />
                  </span>
                  <span className="col-start-2 sm:col-start-auto text-foreground">
                    <span className="font-bold">{money(q.pricePerUnit)}</span>
                    {q.request?.unit && (
                      <span className="text-[11px] text-muted-foreground"> {fill(m.common.perUnit, { unit: enumText(q.request.unit) })}</span>
                    )}
                  </span>
                  <span className="col-start-2 sm:col-start-auto text-muted-foreground">
                    {m.common.total}: {money(q.totalPrice)}
                  </span>
                  <span className="hidden sm:flex flex-col items-end gap-1 justify-self-end">
                    <SelectedPill q={q} />
                    {q.contract && <span className="text-[11px] font-semibold text-primary">{fill(m.quotes.contractNo, { id: q.contract.id })}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </ListShell>
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total} hasMore={data?.hasMore} busy={isFetching} setPage={setPage} />
      </div>
    </div>
  );
};

const ContractSection: React.FC<{ contract: MContract }> = ({ contract: k }) => {
  const m = useMT();
  const c = m.common;
  return (
    <Section title={m.quotes.contractTitle} icon={<FileSignature className="w-4 h-4 text-primary" />}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Info label={c.contract}>#{k.id}</Info>
        <Info label={c.status}>
          <ContractStatusPill status={latestStatus(k.statuses)} />
        </Info>
        <Info label={c.respondedOn}>{dateTime(k.respondedDate)}</Info>
        <Info label={c.remark}>{k.remark}</Info>
      </div>
    </Section>
  );
};

export const MaterialQuotationDetailPage: React.FC = () => {
  const m = useMT();
  const c = m.common;
  const { id: rawId } = useParams();
  const id = Number(rawId) || null;
  const navigate = useNavigate();
  const { data: q, isLoading, isError, isFetching, refetch } = useMaterialQuoteDetail(id);
  const remove = useDeleteMaterialQuote();
  const [pricing, setPricing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const manage = MATERIAL_PORTAL.canManageQuotes;

  const confirmDelete = async () => {
    if (!q) return;
    try {
      await remove.mutateAsync(q.id);
      toast.success(m.quotes.deleted);
      navigate(P.quotes);
    } catch (err) {
      toast.error(serverMessage(err, m.quotes.deleteError));
      setDeleting(false);
    }
  };

  if (!id) return <p className="text-sm text-muted-foreground">{c.invalidId}</p>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={P.quotes} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5" /> {m.quotes.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h1 className="text-xl font-black text-foreground">{fill(m.quotes.detailTitle, { id })}</h1>
            {q && <SelectedPill q={q} />}
            {q?.locked && (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Lock className="w-3 h-3" /> {c.locked}
              </span>
            )}
          </div>
        </div>
        {q && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => refetch()} disabled={isFetching} className={btnSecondary}>
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {c.refresh}
            </button>
            {manage && (
              <>
                <button onClick={() => setPricing(true)} disabled={Boolean(q.locked)} title={q.locked ? m.quotes.lockedHint : undefined} className={btnSecondary}>
                  <Pencil className="w-3.5 h-3.5" /> {m.quotes.editPrice}
                </button>
                <button onClick={() => setDeleting(true)} disabled={Boolean(q.locked)} title={q.locked ? m.quotes.lockedHint : undefined} className={btnDanger}>
                  <Trash2 className="w-3.5 h-3.5" /> {m.quotes.delete}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {!q ? (
        <DetailState isLoading={isLoading} isError={isError} onRetry={() => refetch()} />
      ) : (
        <>
          <Section title={c.quote} icon={<Tag className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Info label={c.unitPrice}>
                {money(q.pricePerUnit)}
                {q.request?.unit && <span className="block font-normal text-muted-foreground">{fill(c.perUnit, { unit: enumText(q.request.unit) })}</span>}
              </Info>
              <Info label={c.total}>{money(q.totalPrice)}</Info>
              <Info label={c.respondedOn}>{dateTime(q.respondedDate)}</Info>
              <Info label={c.selected}>{q.selected ? (q.selectedByAccount ? fill(m.quotes.selectedBy, { who: q.selectedByAccount }) : c.yes) : c.no}</Info>
            </div>
            {q.remark && <Info label={c.remark}>{q.remark}</Info>}
          </Section>
          {q.contract && <ContractSection contract={q.contract} />}
          <RequestSummary request={q.request} />
        </>
      )}

      {pricing && q && <EditPriceModal quote={q} onClose={() => setPricing(false)} />}
      <ConfirmationModal
        isOpen={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={confirmDelete}
        title={m.quotes.deleteTitle}
        description={fill(m.quotes.deleteDesc, { id })}
        confirmText={m.quotes.delete}
        cancelText={c.cancel}
        variant="danger"
        isLoading={remove.isPending}
      />
    </div>
  );
};

/** GET material/request/quotation/{id}/update/price/{price} */
const EditPriceModal: React.FC<{ quote: MQuote; onClose: () => void }> = ({ quote, onClose }) => {
  const m = useMT();
  const c = m.common;
  const update = useUpdateMaterialQuotePrice();
  const [price, setPrice] = useState(quote.pricePerUnit != null ? String(quote.pricePerUnit) : "");
  const qty = Number(quote.request?.quantity) || 0;
  const value = Number(price);
  const valid = price.trim() !== "" && Number.isFinite(value) && value > 0;

  const save = async () => {
    if (!valid) return toast.error(c.priceInvalid);
    try {
      await update.mutateAsync({ id: quote.id, price: value });
      toast.success(m.quotes.priceSaved);
      onClose();
    } catch (err) {
      toast.error(serverMessage(err, m.quotes.priceError));
    }
  };

  return (
    <Modal
      title={fill(m.quotes.editPriceTitle, { id: quote.id })}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className={btnSecondary}>
            {c.cancel}
          </button>
          <button onClick={save} disabled={update.isPending} className={btnPrimary}>
            {update.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />} {m.quotes.savePrice}
          </button>
        </>
      }
    >
      <label className="space-y-1 block">
        <span className="font-semibold text-foreground">
          {c.unitPrice} (ETB){quote.request?.unit ? ` — ${fill(c.perUnit, { unit: enumText(quote.request.unit) })}` : ""}
        </span>
        <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" autoFocus className={fieldClass} />
        {valid && qty > 0 && <span className="block text-[11px] text-muted-foreground">{fill(c.approxTotal, { amount: money(value * qty) })}</span>}
      </label>
    </Modal>
  );
};
