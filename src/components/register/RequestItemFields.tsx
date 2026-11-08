import React, { useMemo } from "react";
import { Control, FieldErrors, UseFormRegister, UseFormSetValue, useWatch } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RegisterRequestItemFormData } from "@/schemas";

// Any form with an `items` array of request rows (registration, new request, add machine).
export type ItemsForm = { items: RegisterRequestItemFormData[] };

// react-hook-form types don't narrow to a sub-shape, so bigger forms pass their bindings through this.
export function itemFormBindings<T extends ItemsForm>(
  control: Control<T>,
  register: UseFormRegister<T>,
  setValue: UseFormSetValue<T>,
  errors: FieldErrors<T>
) {
  return {
    control: control as unknown as Control<ItemsForm>,
    register: register as unknown as UseFormRegister<ItemsForm>,
    setValue: setValue as unknown as UseFormSetValue<ItemsForm>,
    errors: errors as unknown as FieldErrors<ItemsForm>,
  };
}
import { PublicMachineModel, PublicSubClassification } from "@/services/catalog/catalogService";
import { BILLING_UNITS, SHIFT_TYPES } from "@/types/rentRequest";

export const fieldClass =
  "w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none";

// "Angle Dozer | BULLDOZER TYPE" -> "Angle Dozer"
export const cleanTypeName = (name?: string | null) => (name || "").split("|")[0].trim();

// "BULLDOZER TYPE" -> "Bulldozer Type"
export const titleCase = (value?: string | null) =>
  (value || "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

interface RequestItemFieldsProps {
  index: number;
  control: Control<ItemsForm>;
  register: UseFormRegister<ItemsForm>;
  setValue: UseFormSetValue<ItemsForm>;
  errors: FieldErrors<ItemsForm>;
  subClassifications: PublicSubClassification[];
  models: PublicMachineModel[];
  isLoadingTypes: boolean;
  canRemove: boolean;
  onRemove: () => void;
  errorText: (key?: string) => string | undefined;
}

const FieldError: React.FC<{ text?: string }> = ({ text }) =>
  text ? <p className="text-[11px] text-destructive">{text}</p> : null;

export const RequestItemFields: React.FC<RequestItemFieldsProps> = ({
  index,
  control,
  register,
  setValue,
  errors,
  subClassifications,
  models,
  isLoadingTypes,
  canRemove,
  onRemove,
  errorText,
}) => {
  const { t } = useLanguage();
  const r = t.auth.register;
  const itemErrors = errors.items?.[index];

  const category = useWatch({ control, name: `items.${index}.category` });
  const subClassificationId = useWatch({ control, name: `items.${index}.subClassificationId` });
  const endDateUnknown = useWatch({ control, name: `items.${index}.endDateUnknown` });

  const categories = useMemo(() => {
    const byId = new Map<number, string>();
    subClassifications.forEach((s) => {
      if (s.classification?.id) byId.set(s.classification.id, titleCase(s.classification.isoName || s.classification.name));
    });
    return [...byId.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [subClassifications]);

  const types = useMemo(
    () =>
      subClassifications
        .filter((s) => !category || String(s.classification?.id) === category)
        .map((s) => ({ id: s.id, name: cleanTypeName(s.name) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [subClassifications, category]
  );

  const typeModels = useMemo(
    () =>
      subClassificationId
        ? models
            .filter((m) => String(m.subClassificationDto?.id) === subClassificationId)
            .sort((a, b) => (a.description || a.name).localeCompare(b.description || b.name))
        : [],
    [models, subClassificationId]
  );

  const categoryField = register(`items.${index}.category`);
  const typeField = register(`items.${index}.subClassificationId`);
  const endUnknownField = register(`items.${index}.endDateUnknown`);

  return (
    <div className="rounded-lg border border-border p-3 sm:p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-foreground">{r.machineN.replace("{n}", String(index + 1))}</p>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{r.remove}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">{r.categoryLabel}</label>
          <select
            {...categoryField}
            onChange={(e) => {
              categoryField.onChange(e);
              // A type from another category no longer fits.
              const stillFits = subClassifications.some(
                (s) => String(s.id) === subClassificationId && (!e.target.value || String(s.classification?.id) === e.target.value)
              );
              if (!stillFits) {
                setValue(`items.${index}.subClassificationId`, "");
                setValue(`items.${index}.machineModelId`, "");
              }
            }}
            className={fieldClass}
          >
            <option value="">{r.allCategories}</option>
            {categories.map(([id, name]) => (
              <option key={id} value={String(id)}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-foreground">
            {r.typeLabel} <span className="text-destructive">*</span>
          </label>
          <select
            {...typeField}
            onChange={(e) => {
              typeField.onChange(e);
              setValue(`items.${index}.machineModelId`, "");
            }}
            disabled={isLoadingTypes}
            className={fieldClass}
          >
            <option value="">{isLoadingTypes ? r.loading : r.selectType}</option>
            {types.map((ty) => (
              <option key={ty.id} value={String(ty.id)}>
                {ty.name}
              </option>
            ))}
          </select>
          <FieldError text={errorText(itemErrors?.subClassificationId?.message)} />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">{r.modelLabel}</label>
          <select
            {...register(`items.${index}.machineModelId`)}
            disabled={!subClassificationId || typeModels.length === 0}
            className={`${fieldClass} disabled:opacity-60`}
          >
            <option value="">{r.anyModel}</option>
            {typeModels.map((m) => (
              <option key={m.id} value={String(m.id)}>
                {m.description || m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-foreground">
            {r.quantityLabel} <span className="text-destructive">*</span>
          </label>
          <input {...register(`items.${index}.quantity`)} inputMode="numeric" className={fieldClass} />
          <FieldError text={errorText(itemErrors?.quantity?.message)} />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">{r.billingLabel}</label>
          <select {...register(`items.${index}.billingUnit`)} className={fieldClass}>
            {BILLING_UNITS.map((u) => (
              <option key={u} value={u}>
                {r.billingUnits[u]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">{r.shiftLabel}</label>
          <select {...register(`items.${index}.shiftType`)} className={fieldClass}>
            {SHIFT_TYPES.map((s) => (
              <option key={s} value={s}>
                {r.shiftTypes[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-foreground">
            {r.startDateLabel} <span className="text-destructive">*</span>
          </label>
          <input {...register(`items.${index}.expectedStartDate`)} type="date" className={fieldClass} />
          <FieldError text={errorText(itemErrors?.expectedStartDate?.message)} />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-foreground">
            {r.endDateLabel} {!endDateUnknown && <span className="text-destructive">*</span>}
          </label>
          <input
            {...register(`items.${index}.expectedEndDate`)}
            type="date"
            disabled={endDateUnknown}
            className={`${fieldClass} disabled:opacity-50`}
          />
          <FieldError text={errorText(itemErrors?.expectedEndDate?.message)} />
        </div>

        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
            <input
              type="checkbox"
              {...endUnknownField}
              onChange={(e) => {
                endUnknownField.onChange(e);
                if (e.target.checked) setValue(`items.${index}.expectedEndDate`, "");
              }}
              className="accent-primary"
            />
            {r.endDateUnknown}
          </label>
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label className="text-xs font-medium text-foreground">{r.remarksLabel}</label>
          <input {...register(`items.${index}.remarks`)} placeholder={r.remarksPlaceholder} className={fieldClass} />
        </div>
      </div>
    </div>
  );
};
