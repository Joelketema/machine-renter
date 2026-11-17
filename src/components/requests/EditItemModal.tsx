import React, { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { fieldClass, cleanTypeName } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import { usePublicMachineModels, usePublicSubClassifications } from "@/services/api/queries/useCatalogQueries";
import { useUpdateRequestItem } from "@/services/api/queries/useRentRequestQueries";
import {
  BILLING_UNITS,
  DURATION_TYPES,
  DURATION_UNITS,
  RentRequestItem,
  RentRequestItemProperty,
  SHIFT_TYPES,
} from "@/types/rentRequest";
import { formatDate } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

type Kind = "type" | "model" | "select" | "int" | "date" | "bool" | "text";

interface Field {
  property: RentRequestItemProperty;
  kind: Kind;
  options?: readonly string[];
  min?: number;
}

const FIELDS: Field[] = [
  { property: "subClassification", kind: "type" },
  { property: "machineModel", kind: "model" },
  { property: "quantity", kind: "int", min: 1 },
  { property: "durationType", kind: "select", options: DURATION_TYPES },
  { property: "durationValue", kind: "int", min: 1 },
  { property: "durationUnit", kind: "select", options: DURATION_UNITS },
  { property: "billingUnit", kind: "select", options: [...BILLING_UNITS, "PER_TRIP"] },
  { property: "shiftType", kind: "select", options: SHIFT_TYPES },
  { property: "workingHoursPerDay", kind: "int", min: 0 },
  { property: "estimatedUsageHours", kind: "int", min: 0 },
  { property: "expectedTripsPerDay", kind: "int", min: 0 },
  { property: "expectedStartDate", kind: "date" },
  { property: "expectedEndDate", kind: "date" },
  { property: "startDate", kind: "date" },
  { property: "endDate", kind: "date" },
  { property: "flexibleEndDate", kind: "bool" },
  { property: "remarks", kind: "text" },
];

/** The value the API expects for each property, taken from the item as it is now. */
const currentValue = (item: RentRequestItem, property: RentRequestItemProperty): string => {
  if (property === "subClassification") return item.subClassification?.id != null ? String(item.subClassification.id) : "";
  if (property === "machineModel") return item.machineModel?.id != null ? String(item.machineModel.id) : "";
  const v = (item as any)[property];
  if (v === null || v === undefined) return "";
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  return String(v);
};

interface EditItemModalProps {
  item: RentRequestItem | null;
  onClose: () => void;
}

/** Edit a machine line on a rent request, one property at a time (POST rent/request/item/update). */
export const EditItemModal: React.FC<EditItemModalProps> = ({ item, onClose }) => {
  const { t, lang } = useLanguage();
  const r = t.auth.register;
  const e = t.requests.detail.itemEdit;
  const mutation = useUpdateRequestItem();
  const [editing, setEditing] = useState<RentRequestItemProperty | null>(null);
  const [draft, setDraft] = useState("");
  const isOpen = Boolean(item);

  const { data: subClassifications = [] } = usePublicSubClassifications(isOpen);
  const { data: allModels = [], isFetching: isLoadingModels } = usePublicMachineModels(isOpen);

  useEffect(() => {
    setEditing(null);
  }, [item?.id]);

  const types = useMemo(
    () =>
      subClassifications
        .map((s) => ({ id: s.id, name: cleanTypeName(s.name) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [subClassifications]
  );
  const subId = item?.subClassification?.id;
  const models = useMemo(
    () =>
      allModels
        .filter((m) => subId != null && String(m.subClassificationDto?.id) === String(subId))
        .sort((a, b) => (a.description || a.name).localeCompare(b.description || b.name)),
    [allModels, subId]
  );

  if (!item) return null;

  const label = (f: Field) => e.fields[f.property];
  const fill = (text: string, f: Field) => text.replace("{field}", label(f));

  const optionLabel = (f: Field, code: string): string => {
    if (f.property === "durationType") return (e.durationTypes as Record<string, string>)[code] || code;
    if (f.property === "durationUnit") return (e.durationUnits as Record<string, string>)[code] || code;
    if (f.property === "billingUnit") return code === "PER_TRIP" ? e.perTrip : (r.billingUnits as Record<string, string>)[code] || code;
    if (f.property === "shiftType") return (r.shiftTypes as Record<string, string>)[code] || code;
    return code;
  };

  const display = (f: Field): string => {
    const v = currentValue(item, f.property);
    switch (f.kind) {
      case "type":
        return cleanTypeName(item.subClassification?.name) || "—";
      case "model":
        return item.machineModel?.description || item.machineModel?.name || r.anyModel;
      case "select":
        return v ? optionLabel(f, v) : "—";
      case "date":
        return v ? formatDate(v, lang) : "—";
      default:
        return v || "—";
    }
  };

  const save = async (f: Field, value: string) => {
    if (f.kind === "int") {
      const n = Number(value);
      if (value === "" || !Number.isInteger(n) || n < 0) {
        toast.error(fill(e.wholeNumber, f));
        return;
      }
      if (n < (f.min ?? 0)) {
        toast.error(fill(e.atLeastOne, f));
        return;
      }
    } else if (f.kind !== "text" && !value) {
      toast.error(fill(e.choose, f));
      return;
    }
    if (value === currentValue(item, f.property)) {
      setEditing(null);
      return;
    }
    try {
      await mutation.mutateAsync({ itemId: item.id, property: f.property, newValue: value });
      toast.success(fill(e.updated, f));
      setEditing(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, fill(e.failed, f)));
    }
  };

  const startEdit = (f: Field) => {
    const v = currentValue(item, f.property);
    setDraft(v || (f.kind === "select" ? f.options?.[0] || "" : ""));
    setEditing(f.property);
  };

  const editor = (f: Field) => {
    switch (f.kind) {
      case "type":
        return (
          <select autoFocus value={draft} onChange={(ev) => setDraft(ev.target.value)} className={fieldClass}>
            <option value="">{r.selectType}</option>
            {types.map((ty) => (
              <option key={ty.id} value={String(ty.id)}>
                {ty.name}
              </option>
            ))}
          </select>
        );
      case "model":
        return (
          <select autoFocus value={draft} onChange={(ev) => setDraft(ev.target.value)} className={fieldClass} disabled={isLoadingModels}>
            <option value="">{isLoadingModels ? r.loading : models.length ? e.chooseModel : e.noModels}</option>
            {models.map((m) => (
              <option key={m.id} value={String(m.id)}>
                {m.description || m.name}
              </option>
            ))}
          </select>
        );
      case "select":
        return (
          <select autoFocus value={draft} onChange={(ev) => setDraft(ev.target.value)} className={fieldClass}>
            {f.options?.map((o) => (
              <option key={o} value={o}>
                {optionLabel(f, o)}
              </option>
            ))}
          </select>
        );
      case "int":
        return (
          <input
            autoFocus
            type="number"
            inputMode="numeric"
            min={f.min ?? 0}
            step={1}
            value={draft}
            onChange={(ev) => setDraft(ev.target.value)}
            onKeyDown={(ev) => ev.key === "Enter" && save(f, draft.trim())}
            className={fieldClass}
          />
        );
      case "date":
        return <input autoFocus type="date" value={draft} onChange={(ev) => setDraft(ev.target.value)} className={fieldClass} />;
      default:
        return (
          <textarea autoFocus value={draft} onChange={(ev) => setDraft(ev.target.value)} rows={3} className={`${fieldClass} resize-none`} />
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
      <div className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">{e.title}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {item.quantity} × {cleanTypeName(item.subClassification?.name)}
              {item.machineModel ? ` (${item.machineModel.description || item.machineModel.name})` : ""}. {e.hint}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted" aria-label={e.cancel}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {item.contracted && (
          <p className="px-3 py-2 rounded-lg text-xs bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
            {e.contractedNote}
          </p>
        )}

        <div className="text-xs">
          {FIELDS.map((f) => {
            if (f.kind === "bool") {
              const on = currentValue(item, f.property) === "true";
              return (
                <div key={f.property} className="flex items-center gap-3 py-2.5 border-b border-border/60">
                  <div className="w-32 sm:w-44 shrink-0 font-semibold text-muted-foreground">{label(f)}</div>
                  <div className="flex-1 text-foreground">{on ? e.yes : e.no}</div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={label(f)}
                    disabled={mutation.isPending}
                    onClick={() => save(f, String(!on))}
                    className={`relative w-9 h-5 rounded-full transition-colors disabled:opacity-50 ${on ? "bg-primary" : "bg-muted-foreground/30"}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`} />
                  </button>
                </div>
              );
            }
            const isEditing = editing === f.property;
            return (
              <div key={f.property} className="flex items-start gap-3 py-2.5 border-b border-border/60 last:border-0">
                <div className="w-32 sm:w-44 shrink-0 font-semibold text-muted-foreground pt-1">{label(f)}</div>
                <div className="flex-1 min-w-0 text-foreground">
                  {isEditing ? editor(f) : <p className="pt-1 whitespace-pre-wrap break-words">{display(f)}</p>}
                  {isEditing && f.property === "subClassification" && item.machineModel && (
                    <p className="mt-1 text-[11px] text-muted-foreground">{e.typeChangedNote}</p>
                  )}
                </div>
                <div className="shrink-0">
                  {isEditing ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => save(f, draft.trim())}
                        disabled={mutation.isPending}
                        className="p-1.5 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-50"
                        title={e.save}
                        aria-label={e.save}
                      >
                        {mutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:bg-muted"
                        title={e.cancel}
                        aria-label={e.cancel}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEdit(f)}
                      disabled={mutation.isPending}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-50"
                      title={label(f)}
                      aria-label={`${e.edit}: ${label(f)}`}
                      data-field={f.property}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted"
          >
            {e.done}
          </button>
        </div>
      </div>
    </div>
  );
};
