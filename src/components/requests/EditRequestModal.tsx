import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fieldClass } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import { usePaymentTerms, useUpdateRentRequest } from "@/services/api/queries/useRentRequestQueries";
import { RentRequest, RequestUpdateProperty } from "@/types/rentRequest";
import { SERVICE_FIELDS } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

// Form field -> property name the update endpoint expects (some differ from the DTO names).
const PROPERTY: Record<(typeof SERVICE_FIELDS)[number], RequestUpdateProperty> = {
  requiresOperator: "requireOperator",
  operatorFoodProvided: "operatorFoodProvide",
  operatorResidentProvided: "operatorResidentProvided",
  fuelProvided: "fuelProvided",
  transportationRequired: "transportationRequired",
};

interface EditRequestModalProps {
  request: RentRequest;
  onClose: () => void;
}

export const EditRequestModal: React.FC<EditRequestModalProps> = ({ request, onClose }) => {
  const { t } = useLanguage();
  const d = t.requests.detail;
  const r = t.auth.register;
  const paymentTerms = usePaymentTerms();
  const mutation = useUpdateRentRequest();

  const [purpose, setPurpose] = useState(request.purpose || "");
  const [instructions, setInstructions] = useState(request.specialInstructions || "");
  const [paymentTerm, setPaymentTerm] = useState(request.paymentTerm || "CASH_IN_ADVANCE");
  const [services, setServices] = useState(() =>
    Object.fromEntries(SERVICE_FIELDS.map((f) => [f, Boolean(request[f])])) as Record<(typeof SERVICE_FIELDS)[number], boolean>
  );
  const [purposeError, setPurposeError] = useState(false);

  const toggle = (f: (typeof SERVICE_FIELDS)[number]) =>
    setServices((s) => {
      const next = { ...s, [f]: !s[f] };
      if (f === "requiresOperator" && !next.requiresOperator) {
        next.operatorFoodProvided = false;
        next.operatorResidentProvided = false;
      }
      return next;
    });

  const save = async () => {
    if (purpose.trim().length < 2) {
      setPurposeError(true);
      return;
    }
    const changes: [RequestUpdateProperty, string][] = [];
    if (purpose.trim() !== (request.purpose || "")) changes.push(["purpose", purpose.trim()]);
    if (instructions.trim() !== (request.specialInstructions || "")) changes.push(["specialInstruction", instructions.trim()]);
    if (paymentTerm !== (request.paymentTerm || "")) changes.push(["paymentTerm", paymentTerm]);
    SERVICE_FIELDS.forEach((f) => {
      if (services[f] !== Boolean(request[f])) changes.push([PROPERTY[f], String(services[f])]);
    });
    if (changes.length === 0) {
      toast(d.noChanges);
      onClose();
      return;
    }
    try {
      await mutation.mutateAsync({ id: request.id, changes });
      toast.success(d.updatedToast);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, d.actionError));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">{d.editTitle}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted" aria-label={t.projects.cancel}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              {r.purposeLabel} <span className="text-destructive">*</span>
            </label>
            <textarea
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value);
                setPurposeError(false);
              }}
              rows={2}
              className={`${fieldClass} resize-none`}
            />
            {purposeError && <p className="text-[11px] text-destructive">{r.errors.purposeRequired}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{r.specialInstructionsLabel}</label>
            <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2} className={`${fieldClass} resize-none`} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{r.paymentTermLabel}</label>
            <select value={paymentTerm} onChange={(e) => setPaymentTerm(e.target.value)} className={fieldClass}>
              {paymentTerms.map((p) => (
                <option key={p} value={p}>
                  {(r.paymentTerms as Record<string, string>)[p] || p}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {SERVICE_FIELDS.filter(
              (f) => services.requiresOperator || (f !== "operatorFoodProvided" && f !== "operatorResidentProvided")
            ).map((f) => (
              <label
                key={f}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-muted/30 text-xs font-medium text-foreground cursor-pointer"
              >
                <input type="checkbox" checked={services[f]} onChange={() => toggle(f)} className="accent-primary" />
                {r[f]}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted"
          >
            {t.projects.cancel}
          </button>
          <button
            onClick={save}
            disabled={mutation.isPending}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{mutation.isPending ? d.saving : d.saveChanges}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
