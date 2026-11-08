import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { RequestItemFields, itemFormBindings } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import { addRequestItemSchema, AddRequestItemFormData } from "@/schemas";
import { useAddRequestItem } from "@/services/api/queries/useRentRequestQueries";
import { usePublicMachineModels, usePublicSubClassifications } from "@/services/api/queries/useCatalogQueries";
import { emptyItem, toItemPayload } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

interface AddItemModalProps {
  isOpen: boolean;
  requestId: number;
  // Dates of an existing row, so the new one starts with the same period.
  defaults?: { expectedStartDate?: string | null; expectedEndDate?: string | null };
  onClose: () => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, requestId, defaults, onClose }) => {
  if (!isOpen) return null;
  return <AddItemForm requestId={requestId} defaults={defaults} onClose={onClose} />;
};

// Mounted only while open, so the form starts fresh each time.
const AddItemForm: React.FC<Omit<AddItemModalProps, "isOpen">> = ({ requestId, defaults, onClose }) => {
  const { t } = useLanguage();
  const r = t.auth.register;
  const d = t.requests.detail;
  const mutation = useAddRequestItem();
  const { data: subClassifications = [], isLoading: isLoadingTypes } = usePublicSubClassifications();
  const { data: models = [] } = usePublicMachineModels();
  const errorText = (key?: string) => (key ? (r.errors as Record<string, string>)[key] || key : undefined);

  const start = defaults?.expectedStartDate?.slice(0, 10);
  const end = defaults?.expectedEndDate?.slice(0, 10);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AddRequestItemFormData>({
    resolver: zodResolver(addRequestItemSchema),
    defaultValues: {
      items: [
        {
          ...emptyItem(),
          ...(start ? { expectedStartDate: start } : {}),
          ...(end ? { expectedEndDate: end } : start ? { endDateUnknown: true } : {}),
        },
      ],
    },
  });

  const onSubmit = async (data: AddRequestItemFormData) => {
    try {
      await mutation.mutateAsync({ requestId, item: toItemPayload(data.items[0]) });
      toast.success(d.updatedToast);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, d.actionError));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">{d.addTitle}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted" aria-label={t.projects.cancel}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <RequestItemFields
          index={0}
          {...itemFormBindings(control, register, setValue, errors)}
          subClassifications={subClassifications}
          models={models}
          isLoadingTypes={isLoadingTypes}
          canRemove={false}
          onRemove={() => undefined}
          errorText={errorText}
        />

        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted"
          >
            {t.projects.cancel}
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
          >
            {mutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{mutation.isPending ? d.adding : d.add}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
