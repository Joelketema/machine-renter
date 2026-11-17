import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, X, Plus, Trash2, Loader2, Ban, Lock, RefreshCw, Pencil, FileText } from "lucide-react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { RequestStatusBadge } from "@/components/requests/StatusBadge";
import { AddItemModal } from "@/components/requests/AddItemModal";
import { RequestQuotes } from "@/components/requests/RequestQuotes";
import { EditRequestModal } from "@/components/requests/EditRequestModal";
import { EditItemModal } from "@/components/requests/EditItemModal";
import { fieldClass } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import {
  useCancelRentRequest,
  useContractByRequest,
  useDeleteRentRequest,
  useRemoveRequestItem,
  useRentRequestDetail,
  useUpdateItemQuantity,
} from "@/services/api/queries/useRentRequestQueries";
import { RentRequestItem } from "@/types/rentRequest";
import {
  SERVICE_FIELDS,
  canCancelRequest,
  canEditRequest,
  formatDate,
  itemLabel,
} from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

const Card: React.FC<{ title: string; action?: React.ReactNode; children: React.ReactNode; flush?: boolean }> = ({
  title,
  action,
  children,
  flush,
}) => (
  <div className="rounded-xl border border-border bg-card overflow-hidden">
    <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center justify-between gap-2">
      <h2 className="text-sm font-bold text-foreground">{title}</h2>
      {action}
    </div>
    <div className={flush ? "" : "p-4 sm:p-5"}>{children}</div>
  </div>
);

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col sm:flex-row sm:gap-3 text-xs">
    <dt className="sm:w-36 shrink-0 font-semibold text-muted-foreground">{label}</dt>
    <dd className="text-foreground whitespace-pre-wrap">{children}</dd>
  </div>
);

export const RequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useLanguage();
  const d = t.requests.detail;
  const r = t.auth.register;
  const { data: request, isLoading, isError, refetch, isRefetching } = useRentRequestDetail(id);
  const cancelMutation = useCancelRentRequest();
  const removeMutation = useRemoveRequestItem();
  const quantityMutation = useUpdateItemQuantity();
  const deleteMutation = useDeleteRentRequest();
  const { data: contract } = useContractByRequest(request?.id);
  const navigate = useNavigate();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState(false);
  const [removing, setRemoving] = useState<RentRequestItem | null>(null);
  // Track by id so the modal shows the refreshed item after each save.
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [quantities, setQuantities] = useState<Record<number, string>>({});

  if (isLoading) return <LoadingSpinner message={r.loading} />;

  if (isError || !request) {
    return (
      <div className="space-y-4">
        <Link to="/requests" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" /> {d.back}
        </Link>
        <EmptyState icon={X} title={d.notFound} description={d.notFoundDesc} />
      </div>
    );
  }

  const items = request.items || [];
  const editable = canEditRequest(request.lastStatus);
  const isDraft = (request.lastStatus || "DRAFT") === "DRAFT";
  const ownContract = contract?.id ? contract : null;
  const cancellable = canCancelRequest(request.lastStatus);
  const services = SERVICE_FIELDS.filter((f) => request[f]).map((f) => r[f]);
  const history = [...(request.statuses || [])].sort((a, b) =>
    String(b.createDateTime || "").localeCompare(String(a.createDateTime || ""))
  );

  const saveQuantity = async (item: RentRequestItem) => {
    const value = Number(quantities[item.id]);
    if (!Number.isInteger(value) || value < 1) {
      toast.error(r.errors.quantityInvalid);
      return;
    }
    try {
      await quantityMutation.mutateAsync({ itemId: item.id, quantity: value });
      setQuantities((q) => {
        const next = { ...q };
        delete next[item.id];
        return next;
      });
      toast.success(d.updatedToast);
    } catch (err) {
      toast.error(extractErrorMessage(err, d.actionError));
    }
  };

  const removeItem = async () => {
    if (!removing) return;
    try {
      await removeMutation.mutateAsync(removing.id);
      toast.success(d.updatedToast);
    } catch (err) {
      toast.error(extractErrorMessage(err, d.actionError));
    } finally {
      setRemoving(null);
    }
  };

  const deleteRequest = async () => {
    try {
      await deleteMutation.mutateAsync(request.id);
      toast.success(d.deletedToast);
      navigate("/requests");
    } catch (err) {
      toast.error(extractErrorMessage(err, d.actionError));
      setIsDeleteOpen(false);
    }
  };

  const cancelRequest = async () => {
    if (!cancelReason.trim()) {
      setCancelError(true);
      return;
    }
    try {
      await cancelMutation.mutateAsync({ id: request.id, remark: cancelReason.trim() });
      toast.success(d.cancelledToast);
      setIsCancelOpen(false);
      setCancelReason("");
    } catch (err) {
      toast.error(extractErrorMessage(err, d.actionError));
    }
  };

  const dates = (item: RentRequestItem) => {
    const start = formatDate(item.expectedStartDate || item.startDate, lang);
    const endValue = item.expectedEndDate || item.endDate;
    return endValue ? `${start} – ${formatDate(endValue, lang)}` : `${start} (${d.openEnded})`;
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <Link to="/requests" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-3.5 h-3.5" /> {d.back}
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-border">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">{d.title.replace("{id}", String(request.id))}</h1>
            <RequestStatusBadge status={request.lastStatus} />
          </div>
          {request.project?.name && <p className="text-xs text-muted-foreground mt-1">{request.project.name}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
            aria-label={t.requests.retry}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`} />
          </button>
          {editable && (
            <button
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{d.editDetails}</span>
            </button>
          )}
          {isDraft && (
            <button
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-destructive/30 text-destructive text-xs font-bold hover:bg-destructive/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{d.deleteRequest}</span>
            </button>
          )}
          {cancellable && !isDraft && (
            <button
              onClick={() => setIsCancelOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-destructive/30 text-destructive text-xs font-bold hover:bg-destructive/10"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{d.cancelRequest}</span>
            </button>
          )}
        </div>
      </div>

      {ownContract && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
          <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <FileText className="w-4 h-4 text-emerald-600" /> {d.contractReady}
          </p>
          <Link
            to={`/contracts/${ownContract.id}`}
            className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
          >
            {d.viewContract}
          </Link>
        </div>
      )}

      {/* Details */}
      <Card title={d.project}>
        <dl className="space-y-2.5">
          <Row label={d.project}>{request.project?.name || t.requests.noProject}</Row>
          <Row label={d.purpose}>{request.purpose || "—"}</Row>
          {request.specialInstructions && <Row label={d.specialInstructions}>{request.specialInstructions}</Row>}
          <Row label={d.paymentTerm}>
            {request.paymentTerm ? (r.paymentTerms as Record<string, string>)[request.paymentTerm] || request.paymentTerm : "—"}
          </Row>
          <Row label={d.services}>{services.length ? services.join(" • ") : d.noServices}</Row>
        </dl>
      </Card>

      {/* Machines */}
      <Card
        title={`${d.machines} (${items.length})`}
        flush
        action={
          editable && (
            <button
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/15"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{d.addMachine}</span>
            </button>
          )
        }
      >
        {!editable && cancellable && (
          <p className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-[11px] text-muted-foreground border-b border-border bg-muted/30">
            <Lock className="w-3.5 h-3.5" /> {d.lockedNote}
          </p>
        )}
        <ul className="divide-y divide-border/60">
          {items.map((item) => {
            const { type, model } = itemLabel(item, r.anyModel);
            const draftQty = quantities[item.id];
            const qtyChanged = draftQty !== undefined && draftQty !== String(item.quantity);
            return (
              <li key={item.id} className="p-4 sm:px-5 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">{type}</p>
                    <p className="text-xs text-muted-foreground">{model}</p>
                  </div>
                  {editable ? (
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-muted-foreground">{d.quantity}</label>
                      <input
                        value={draftQty ?? String(item.quantity)}
                        onChange={(e) => setQuantities((q) => ({ ...q, [item.id]: e.target.value }))}
                        inputMode="numeric"
                        className={`${fieldClass} w-16 text-center`}
                      />
                      {qtyChanged && (
                        <button
                          onClick={() => saveQuantity(item)}
                          disabled={quantityMutation.isPending}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold disabled:opacity-50"
                        >
                          {quantityMutation.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                          {d.save}
                        </button>
                      )}
                      <button
                        onClick={() => setEditingItemId(item.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                        aria-label={d.itemEdit.edit}
                        title={d.itemEdit.edit}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => (items.length > 1 ? setRemoving(item) : toast.error(d.lastItem))}
                        className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10"
                        aria-label={d.remove}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-foreground">
                      {d.quantity}: {item.quantity}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-3 text-[11px] text-muted-foreground">
                  <p>
                    <span className="font-semibold">{d.dates}:</span> {dates(item)}
                  </p>
                  <p>
                    <span className="font-semibold">{d.billing}:</span>{" "}
                    {item.billingUnit ? (r.billingUnits as Record<string, string>)[item.billingUnit] || item.billingUnit : "—"}
                  </p>
                  <p>
                    <span className="font-semibold">{d.shift}:</span>{" "}
                    {item.shiftType ? (r.shiftTypes as Record<string, string>)[item.shiftType] || item.shiftType : "—"}
                  </p>
                </div>
                {item.remarks && (
                  <p className="text-[11px] text-muted-foreground">
                    <span className="font-semibold">{d.remarks}:</span> {item.remarks}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <RequestQuotes request={request} hasContract={Boolean(ownContract)} />

      {/* History */}
      {history.length > 0 && (
        <Card title={d.history}>
          <ol className="space-y-3">
            {history.map((h) => (
              <li key={h.id} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs">
                <span className="sm:w-32 shrink-0 text-muted-foreground">{formatDate(h.createDateTime, lang)}</span>
                <RequestStatusBadge status={h.status} />
                {h.remark && <span className="text-muted-foreground">{h.remark}</span>}
              </li>
            ))}
          </ol>
        </Card>
      )}

      <AddItemModal
        isOpen={isAddOpen}
        requestId={request.id}
        defaults={items[0]}
        onClose={() => setIsAddOpen(false)}
      />

      {isEditOpen && <EditRequestModal request={request} onClose={() => setIsEditOpen(false)} />}

      <ConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={deleteRequest}
        title={d.deleteTitle}
        description={d.deleteDesc}
        confirmText={d.deleteRequest}
        cancelText={t.projects.cancel}
        variant="danger"
        isLoading={deleteMutation.isPending}
      />

      <ConfirmationModal
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={removeItem}
        title={d.removeTitle}
        description={d.removeDesc.replace("{machine}", removing ? itemLabel(removing, r.anyModel).type : "")}
        confirmText={d.remove}
        cancelText={t.projects.cancel}
        variant="danger"
        isLoading={removeMutation.isPending}
      />

      <EditItemModal
        item={editable ? items.find((i) => i.id === editingItemId) || null : null}
        onClose={() => setEditingItemId(null)}
      />

      {isCancelOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
          <div className="w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-foreground">{d.cancelTitle}</h2>
              <p className="text-xs text-muted-foreground mt-1">{d.cancelDesc}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {d.cancelReason} <span className="text-destructive">*</span>
              </label>
              <textarea
                autoFocus
                value={cancelReason}
                onChange={(e) => {
                  setCancelReason(e.target.value);
                  setCancelError(false);
                }}
                rows={3}
                placeholder={d.cancelReasonPlaceholder}
                className={`${fieldClass} resize-none`}
              />
              {cancelError && <p className="text-[11px] text-destructive">{d.cancelReasonRequired}</p>}
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-border">
              <button
                onClick={() => setIsCancelOpen(false)}
                className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted"
              >
                {d.keep}
              </button>
              <button
                onClick={cancelRequest}
                disabled={cancelMutation.isPending}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-destructive text-white text-xs font-bold hover:bg-destructive/90 disabled:opacity-50"
              >
                {cancelMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{d.cancelRequest}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
