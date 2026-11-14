import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, FileSignature, MessageSquare, RefreshCw, Tag } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { MContract, latestStatus, useApproveMaterialContract, useMaterialContractDetail, useMaterialContracts } from "./api";
import { MATERIAL_PORTAL } from "./config";
import { RequestSummary } from "./RequestPages";
import { fill, useMT } from "./text";
import {
  ContractStatusPill,
  DetailState,
  Info,
  MaterialTabs,
  Pager,
  Pill,
  Section,
  btnPrimary,
  btnSecondary,
  dateTime,
  enumText,
  money,
  qtyText,
  serverMessage, MaterialName
} from "./ui";

const PAGE_SIZE = 20;
const P = MATERIAL_PORTAL.paths;

// Statuses after which approving makes no sense.
const CLOSED = ["APPROVED", "SUPPLIED", "COMPLETED", "CANCELLED", "SUSPENDED"];

/** Has this portal's side (buyer or supplier) already approved? Falls back to the status when the flag is missing. */
const approvedByMe = (k: MContract) => {
  const flag = MATERIAL_PORTAL.contractRole === "buyer" ? k.buyerApproved : k.supplierApproved;
  if (typeof flag === "boolean") return flag;
  const s = latestStatus(k.statuses);
  if (!s) return false;
  if (MATERIAL_PORTAL.contractRole === "buyer") return s === "PENDING_SUPPLIER_APPROVAL" || CLOSED.includes(s);
  return s === "PENDING_BUYER_APPROVAL" || CLOSED.includes(s);
};

export const MaterialContractsPage: React.FC = () => {
  const m = useMT();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isFetching, refetch } = useMaterialContracts(page, PAGE_SIZE);
  const rows = data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={m.contracts.title}
        description={m.contracts.subtitle}
        actions={
          <button onClick={() => refetch()} disabled={isFetching} className={btnSecondary}>
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {m.common.refresh}
          </button>
        }
      />
      <MaterialTabs />
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-6 text-center text-xs">
            <p className="font-semibold text-foreground">{m.contracts.loadError}</p>
            <button onClick={() => refetch()} className="mt-1 font-bold text-primary hover:underline">
              {m.common.retry}
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            <FileSignature className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-foreground">{m.contracts.empty}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {rows.map((k) => {
              const r = k.quotation?.request;
              return (
                <li key={k.id}>
                  <button
                    onClick={() => navigate(`${P.contracts}/${k.id}`)}
                    className="w-full text-left grid grid-cols-[auto_1fr_auto] sm:grid-cols-[4rem_1.6fr_1fr_1fr_auto] gap-x-3 gap-y-1 items-center px-4 py-3 text-xs hover:bg-muted/40"
                  >
                    <span className="font-bold text-foreground">#{k.id}</span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground truncate"><MaterialName name={r?.subCategory?.name} fallback="—" /></span>
                      <span className="block text-[11px] text-muted-foreground truncate">
                        {[qtyText(r), r?.id ? `${m.common.request} #${r.id}` : ""].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="sm:hidden justify-self-end">
                      <ContractStatusPill status={latestStatus(k.statuses)} />
                    </span>
                    <span className="col-start-2 sm:col-start-auto font-bold text-foreground">{money(k.quotation?.totalPrice)}</span>
                    <span className="col-start-2 sm:col-start-auto text-muted-foreground">{dateTime(k.respondedDate) || "—"}</span>
                    <span className="hidden sm:block justify-self-end">
                      <ContractStatusPill status={latestStatus(k.statuses)} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total} hasMore={data?.hasMore} busy={isFetching} setPage={setPage} />
      </div>
    </div>
  );
};

export const MaterialContractDetailPage: React.FC = () => {
  const m = useMT();
  const c = m.common;
  const { id: rawId } = useParams();
  const id = Number(rawId) || null;
  const { data: k, isLoading, isError, isFetching, refetch } = useMaterialContractDetail(id);
  const approve = useApproveMaterialContract();
  const [approving, setApproving] = useState(false);

  const status = latestStatus(k?.statuses);
  const done = k ? approvedByMe(k) : false;
  const closed = Boolean(status && CLOSED.includes(status));
  const history = useMemo(
    () => [...(k?.statuses || [])].sort((a, b) => (b.dateTime || "").localeCompare(a.dateTime || "") || (b.id ?? 0) - (a.id ?? 0)),
    [k?.statuses]
  );

  const confirmApprove = async () => {
    if (!k) return;
    try {
      await approve.mutateAsync(k.id);
      toast.success(m.contracts.approvedToast);
      refetch();
    } catch (err) {
      toast.error(serverMessage(err, m.contracts.approveError));
    } finally {
      setApproving(false);
    }
  };

  if (!id) return <p className="text-sm text-muted-foreground">{c.invalidId}</p>;
  const q = k?.quotation;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={P.contracts} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5" /> {m.contracts.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h1 className="text-xl font-black text-foreground">{fill(m.contracts.detailTitle, { id })}</h1>
            <ContractStatusPill status={status} />
          </div>
        </div>
        {k && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => refetch()} disabled={isFetching} className={btnSecondary}>
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {c.refresh}
            </button>
            {done ? (
              <Pill text={m.contracts.youApproved} tone="good" />
            ) : (
              <button
                onClick={() => setApproving(true)}
                disabled={closed || approve.isPending}
                title={closed ? m.contracts.closedHint : undefined}
                className={btnPrimary}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {m.contracts.approve}
              </button>
            )}
          </div>
        )}
      </div>

      {!k ? (
        <DetailState isLoading={isLoading} isError={isError} onRetry={() => refetch()} />
      ) : (
        <>
          <Section title={c.contract} icon={<FileSignature className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Info label={c.contract}>#{k.id}</Info>
              <Info label={c.respondedOn}>{dateTime(k.respondedDate)}</Info>
              <Info label={m.contracts.buyerApproved}>
                {typeof k.buyerApproved === "boolean" ? (k.buyerApproved ? c.yes : c.no) : "—"}
              </Info>
              <Info label={m.contracts.supplierApproved}>
                {typeof k.supplierApproved === "boolean" ? (k.supplierApproved ? c.yes : c.no) : "—"}
              </Info>
            </div>
            {k.remark && <Info label={c.remark}>{k.remark}</Info>}
          </Section>

          {(k.buyerComment || k.supplierComment) && (
            <Section title={m.contracts.comments} icon={<MessageSquare className="w-4 h-4 text-primary" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {k.buyerComment && (
                  <Info label={m.contracts.buyerComment}>
                    {k.buyerComment}
                    {k.buyerCommentedDate && <span className="block font-normal text-muted-foreground">{dateTime(k.buyerCommentedDate)}</span>}
                  </Info>
                )}
                {k.supplierComment && (
                  <Info label={m.contracts.supplierComment}>
                    {k.supplierComment}
                    {k.supplierCommentedDate && <span className="block font-normal text-muted-foreground">{dateTime(k.supplierCommentedDate)}</span>}
                  </Info>
                )}
              </div>
            </Section>
          )}

          {q && (
            <Section
              title={c.quote}
              icon={<Tag className="w-4 h-4 text-primary" />}
              actions={
                <Link to={`${P.quotes}/${q.id}`} className="text-xs font-bold text-primary hover:underline">
                  #{q.id}
                </Link>
              }
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Info label={c.unitPrice}>
                  {money(q.pricePerUnit)}
                  {q.request?.unit && <span className="block font-normal text-muted-foreground">{fill(c.perUnit, { unit: enumText(q.request.unit) })}</span>}
                </Info>
                <Info label={c.total}>{money(q.totalPrice)}</Info>
                <Info label={c.respondedOn}>{dateTime(q.respondedDate)}</Info>
                <Info label={c.remark}>{q.remark}</Info>
              </div>
            </Section>
          )}
          {q?.request && <RequestSummary request={q.request} linkToDetail={MATERIAL_PORTAL.contractRole === "buyer"} />}

          <Section title={c.statusHistory}>
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground">{c.noHistory}</p>
            ) : (
              <ol className="space-y-2 text-xs">
                {history.map((s, i) => (
                  <li key={s.id ?? i} className="flex items-start gap-2">
                    <ContractStatusPill status={s.status} />
                    <span className="min-w-0">
                      <span className="block text-muted-foreground">{dateTime(s.dateTime)}</span>
                      {s.remark && <span className="block text-foreground">{s.remark}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </>
      )}

      <ConfirmationModal
        isOpen={approving}
        onClose={() => setApproving(false)}
        onConfirm={confirmApprove}
        title={m.contracts.approveTitle}
        description={fill(m.contracts.approveDesc, { id })}
        confirmText={m.contracts.approve}
        cancelText={c.cancel}
        variant="success"
        isLoading={approve.isPending}
      />
    </div>
  );
};
