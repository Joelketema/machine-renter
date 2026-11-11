import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fieldClass } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import { useUpdateProject } from "@/services/api/queries/useRentRequestQueries";
import { Project } from "@/types/rentRequest";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { extractErrorMessage } from "@/utils/errors";
import { LocationPicker } from "@/components/common/LocationPicker";
import { GeoLocation } from "@/types/location";
import { asLocation } from "@/utils/location";

const dateInput = (v?: string | null) => (v ? v.slice(0, 10) : "");

interface EditProjectModalProps {
  project: Project;
  onClose: () => void;
}

// Matches "ADDIS_ABABA" to the "Addis_Ababa" option.
const regionValue = (value?: string | null) =>
  ETHIOPIAN_REGIONS.find((r) => r.value.toLowerCase() === (value || "").toLowerCase())?.value || "Addis_Ababa";

export const EditProjectModal: React.FC<EditProjectModalProps> = ({ project, onClose }) => {
  const { t } = useLanguage();
  const p = t.projects;
  const mutation = useUpdateProject();
  const [form, setForm] = useState({
    name: project.name || "",
    description: project.description || "",
    region: regionValue(project.region),
    city: project.city || "",
    woreda: project.woreda || "",
    completed: Boolean(project.completed),
    startedDate: dateInput(project.startedDate),
    terminatedDate: dateInput(project.terminatedDate),
  });
  const [location, setLocation] = useState<GeoLocation | null>(asLocation(project.location));
  const [nameError, setNameError] = useState(false);

  const set = (key: "name" | "description" | "region" | "city" | "woreda" | "startedDate" | "terminatedDate") =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    if (form.name.trim().length < 2) {
      setNameError(true);
      return;
    }
    const changes: [string, string][] = [];
    const text = (key: "name" | "description" | "city" | "woreda") => {
      const next = form[key].trim();
      if (next && next !== (project[key] || "")) changes.push([key, next]);
    };
    text("name");
    text("description");
    text("city");
    text("woreda");
    if (form.region !== regionValue(project.region)) changes.push(["region", form.region]);
    if (form.completed !== Boolean(project.completed)) changes.push(["completed", String(form.completed)]);
    if (location && location.id !== asLocation(project.location)?.id) changes.push(["location", String(location.id)]);
    if (form.startedDate && form.startedDate !== dateInput(project.startedDate)) changes.push(["startedDate", form.startedDate]);
    if (form.terminatedDate && form.terminatedDate !== dateInput(project.terminatedDate))
      changes.push(["terminatedDate", form.terminatedDate]);
    if (changes.length === 0) {
      toast(p.noChanges);
      onClose();
      return;
    }
    try {
      await mutation.mutateAsync({ id: project.id, changes });
      toast.success(p.updatedToast);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, p.updateError));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">{p.editTitle}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted" aria-label={p.cancel}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-foreground">
              {p.nameLabel} <span className="text-destructive">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => {
                set("name")(e);
                setNameError(false);
              }}
              className={fieldClass}
            />
            {nameError && <p className="text-[11px] text-destructive">{p.nameRequired}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">{p.regionLabel}</label>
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
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">{p.woredaLabel}</label>
            <input value={form.woreda} onChange={set("woreda")} className={fieldClass} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">{t.locationPicker.label}</label>
            <LocationPicker value={location} onChange={setLocation} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{p.startedDateLabel}</label>
            <input type="date" value={form.startedDate} onChange={set("startedDate")} className={fieldClass} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{p.endDateLabel}</label>
            <input type="date" value={form.terminatedDate} onChange={set("terminatedDate")} className={fieldClass} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">{p.descriptionLabel}</label>
            <textarea value={form.description} onChange={set("description")} rows={2} className={`${fieldClass} resize-none`} />
          </div>
          <label className="sm:col-span-2 flex items-start gap-2 px-3 py-2.5 rounded-lg border border-border bg-muted/30 cursor-pointer">
            <input
              type="checkbox"
              checked={form.completed}
              onChange={(e) => setForm((f) => ({ ...f, completed: e.target.checked }))}
              className="accent-primary mt-0.5"
            />
            <span>
              <span className="block text-xs font-semibold text-foreground">{p.markCompleted}</span>
              <span className="block text-[11px] text-muted-foreground">{p.completedHint}</span>
            </span>
          </label>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted"
          >
            {p.cancel}
          </button>
          <button
            onClick={save}
            disabled={mutation.isPending}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{mutation.isPending ? p.saving : p.save}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
