import React, { useState } from "react";
import { X, Loader2, FolderPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useCreateProject } from "@/services/api/queries/useRentRequestQueries";
import { fieldClass } from "@/components/register/RequestItemFields";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { accountIdFromToken, todayISO } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";
import { LocationPicker } from "@/components/common/LocationPicker";
import { GeoLocation } from "@/types/location";

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const emptyForm = () => ({
  name: "",
  description: "",
  region: "Addis_Ababa",
  city: "",
  woreda: "",
  startedDate: todayISO(),
});

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const p = t.projects;
  const { token } = useAuth();
  const mutation = useCreateProject();
  const [form, setForm] = useState(emptyForm);
  const [nameError, setNameError] = useState(false);
  const [location, setLocation] = useState<GeoLocation | null>(null);

  if (!isOpen) return null;

  const set = (key: keyof ReturnType<typeof emptyForm>) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const close = () => {
    setForm(emptyForm());
    setNameError(false);
    setLocation(null);
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setNameError(true);
      return;
    }
    try {
      await mutation.mutateAsync({
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        country: "Ethiopia",
        region: form.region,
        city: form.city.trim() || undefined,
        woreda: form.woreda.trim() || undefined,
        startedDate: form.startedDate || undefined,
        // The API marks renterId required; renter logins don't return it, so it's read from the token when present.
        renterId: accountIdFromToken(token),
        ...(location ? { locationId: location.id } : {}),
      });
      toast.success(p.createdToast);
      close();
    } catch (err) {
      toast.error(extractErrorMessage(err, p.createError));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
      <form
        onSubmit={submit}
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <FolderPlus className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-foreground">{p.createTitle}</h2>
          </div>
          <button type="button" onClick={close} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted" aria-label={p.cancel}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-foreground">
              {p.nameLabel} <span className="text-destructive">*</span>
            </label>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => {
                set("name")(e);
                setNameError(false);
              }}
              placeholder={p.namePlaceholder}
              className={fieldClass}
            />
            {nameError && <p className="text-[11px] text-destructive">{p.nameRequired}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              {p.regionLabel} <span className="text-destructive">*</span>
            </label>
            <select value={form.region} onChange={set("region")} className={fieldClass}>
              {ETHIOPIAN_REGIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{p.cityLabel}</label>
            <input value={form.city} onChange={set("city")} className={fieldClass} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{p.woredaLabel}</label>
            <input value={form.woreda} onChange={set("woreda")} className={fieldClass} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{p.startedDateLabel}</label>
            <input type="date" value={form.startedDate} onChange={set("startedDate")} className={fieldClass} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">{t.locationPicker.label}</label>
            <p className="text-[11px] text-muted-foreground">{t.locationPicker.hint}</p>
            <LocationPicker value={location} onChange={setLocation} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">{p.descriptionLabel}</label>
            <textarea value={form.description} onChange={set("description")} rows={2} className={`${fieldClass} resize-none`} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={close}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted"
          >
            {p.cancel}
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{mutation.isPending ? p.creating : p.create}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
