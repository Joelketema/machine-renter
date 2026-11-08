import React, { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Plus, Loader2, ClipboardList, Truck, Wrench } from "lucide-react";
import { toast } from "sonner";
import { RequestItemFields, fieldClass, itemFormBindings } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import { createRequestSchema, CreateRequestFormData } from "@/schemas";
import { useCreateRentRequest, useMyProjects, usePaymentTerms } from "@/services/api/queries/useRentRequestQueries";
import { usePublicMachineModels, usePublicSubClassifications } from "@/services/api/queries/useCatalogQueries";
import { RentalRequestCreatePayload } from "@/types/rentRequest";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { SERVICE_FIELDS, emptyItem, newUuid, toItemPayload } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

const Card: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="rounded-xl border border-border bg-card">
    <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center gap-2">
      {icon}
      <h2 className="text-sm font-bold text-foreground">{title}</h2>
    </div>
    <div className="p-4 sm:p-5 space-y-3">{children}</div>
  </div>
);

const Required = () => <span className="text-destructive">*</span>;

export const CreateRequestPage: React.FC = () => {
  const { t } = useLanguage();
  const r = t.auth.register;
  const c = t.requests.create;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const presetProjectId = searchParams.get("projectId") || "";

  const { data: projects = [], isLoading: isLoadingProjects } = useMyProjects();
  const openProjects = projects.filter((p) => !p.completed);
  const { data: subClassifications = [], isLoading: isLoadingTypes, isError: typesError } = usePublicSubClassifications();
  const { data: models = [] } = usePublicMachineModels();
  const mutation = useCreateRentRequest();
  const paymentTerms = usePaymentTerms();

  const errorText = (key?: string) => (key ? (r.errors as Record<string, string>)[key] || key : undefined);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CreateRequestFormData>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      projectMode: "existing",
      projectId: presetProjectId,
      projectName: "",
      projectDescription: "",
      projectRegion: "Addis_Ababa",
      projectCity: "",
      projectWoreda: "",
      purpose: "",
      specialInstructions: "",
      paymentTerm: "CASH_IN_ADVANCE",
      requiresOperator: false,
      operatorFoodProvided: false,
      operatorResidentProvided: false,
      fuelProvided: false,
      transportationRequired: false,
      items: [emptyItem()],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const projectMode = watch("projectMode");
  const requiresOperator = watch("requiresOperator");

  // No open projects yet: start with a new one.
  useEffect(() => {
    if (!isLoadingProjects && openProjects.length === 0) setValue("projectMode", "new");
  }, [isLoadingProjects, openProjects.length, setValue]);

  // Re-apply the preset once the project list has loaded, so the dropdown shows it.
  useEffect(() => {
    if (presetProjectId && openProjects.some((p) => String(p.id) === presetProjectId)) setValue("projectId", presetProjectId);
  }, [openProjects, presetProjectId, setValue]);

  useEffect(() => {
    if (!requiresOperator) {
      setValue("operatorFoodProvided", false);
      setValue("operatorResidentProvided", false);
    }
  }, [requiresOperator, setValue]);

  const onSubmit = async (d: CreateRequestFormData) => {
    const payload: RentalRequestCreatePayload = {
      ...(d.projectMode === "existing"
        ? { projectId: Number(d.projectId) }
        : {
            projectName: d.projectName.trim(),
            projectDescription: d.projectDescription.trim() || undefined,
            projectCountry: "Ethiopia",
            projectRegion: d.projectRegion,
            projectCity: d.projectCity.trim() || undefined,
            projectWoreda: d.projectWoreda.trim() || undefined,
          }),
      purpose: d.purpose.trim(),
      specialInstructions: d.specialInstructions.trim() || undefined,
      paymentTerm: d.paymentTerm,
      paymentOption: "by_renter",
      pricingScheme: "FIXED",
      requiresOperator: d.requiresOperator,
      operatorFoodProvided: d.operatorFoodProvided,
      operatorResidentProvided: d.operatorResidentProvided,
      fuelProvided: d.fuelProvided,
      transportationRequired: d.transportationRequired,
      uuid: newUuid(),
      items: d.items.map(toItemPayload),
    };
    try {
      const created = await mutation.mutateAsync(payload);
      toast.success(c.successToast);
      navigate(created?.id ? `/requests/${created.id}` : "/requests");
    } catch (err) {
      toast.error(extractErrorMessage(err, c.errorToast));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-4xl" noValidate>
      <Link to="/requests" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-3.5 h-3.5" /> {c.back}
      </Link>
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">{c.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{c.subtitle}</p>
      </div>

      {/* Project */}
      <Card icon={<ClipboardList className="w-4 h-4 text-primary" />} title={r.projectSection}>
        <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
          {(["existing", "new"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setValue("projectMode", mode)}
              disabled={mode === "existing" && openProjects.length === 0}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors disabled:opacity-40 ${
                projectMode === mode ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "existing" ? c.projectExisting : c.projectNew}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {projectMode === "existing" ? (
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-foreground">
                {c.projectLabel} <Required />
              </label>
              <select {...register("projectId")} disabled={isLoadingProjects} className={fieldClass}>
                <option value="">{isLoadingProjects ? r.loading : c.selectProject}</option>
                {openProjects.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name}
                  </option>
                ))}
              </select>
              {errors.projectId && <p className="text-[11px] text-destructive">{errorText(errors.projectId.message)}</p>}
            </div>
          ) : (
            <>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">
                  {r.projectNameLabel} <Required />
                </label>
                <input {...register("projectName")} placeholder={r.projectNamePlaceholder} className={fieldClass} />
                {errors.projectName && <p className="text-[11px] text-destructive">{errorText(errors.projectName.message)}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  {r.projectRegionLabel} <Required />
                </label>
                <select {...register("projectRegion")} className={fieldClass}>
                  {ETHIOPIAN_REGIONS.map((reg) => (
                    <option key={reg.value} value={reg.value}>
                      {reg.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">{r.cityLabel}</label>
                <input {...register("projectCity")} placeholder={r.cityPlaceholder} className={fieldClass} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-foreground">{r.woredaLabel}</label>
                <input {...register("projectWoreda")} placeholder={r.woredaPlaceholder} className={fieldClass} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-foreground">{r.projectDescriptionLabel}</label>
                <textarea {...register("projectDescription")} rows={2} className={`${fieldClass} resize-none`} />
              </div>
            </>
          )}

          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-foreground">
              {r.purposeLabel} <Required />
            </label>
            <textarea {...register("purpose")} rows={2} placeholder={r.purposePlaceholder} className={`${fieldClass} resize-none`} />
            {errors.purpose && <p className="text-[11px] text-destructive">{errorText(errors.purpose.message)}</p>}
          </div>
        </div>
      </Card>

      {/* Machines */}
      <Card icon={<Truck className="w-4 h-4 text-primary" />} title={r.machinesSection}>
        {typesError && <p className="text-[11px] text-destructive">{r.typesLoadError}</p>}
        {fields.map((field, index) => (
          <RequestItemFields
            key={field.id}
            index={index}
            {...itemFormBindings(control, register, setValue, errors)}
            subClassifications={subClassifications}
            models={models}
            isLoadingTypes={isLoadingTypes}
            canRemove={fields.length > 1}
            onRemove={() => remove(index)}
            errorText={errorText}
          />
        ))}
        {errors.items?.message && <p className="text-[11px] text-destructive">{errorText(errors.items.message)}</p>}
        <button
          type="button"
          onClick={() => {
            const last = getValues("items").at(-1);
            append({
              ...emptyItem(),
              ...(last
                ? { expectedStartDate: last.expectedStartDate, expectedEndDate: last.expectedEndDate, endDateUnknown: last.endDateUnknown }
                : {}),
            });
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-dashed border-border text-foreground hover:bg-muted"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{r.addMachine}</span>
        </button>
      </Card>

      {/* Services & payment */}
      <Card icon={<Wrench className="w-4 h-4 text-primary" />} title={r.servicesSection}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SERVICE_FIELDS.filter(
            (f) => requiresOperator || (f !== "operatorFoodProvided" && f !== "operatorResidentProvided")
          ).map((f) => (
            <label
              key={f}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-muted/30 text-xs font-medium text-foreground cursor-pointer"
            >
              <input type="checkbox" {...register(f)} className="accent-primary" />
              {r[f]}
            </label>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">{r.paymentTermLabel}</label>
            <select {...register("paymentTerm")} className={fieldClass}>
              {paymentTerms.map((p) => (
                <option key={p} value={p}>
                  {(r.paymentTerms as Record<string, string>)[p] || p}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">{r.specialInstructionsLabel}</label>
            <textarea {...register("specialInstructions")} rows={2} className={`${fieldClass} resize-none`} />
          </div>
        </div>
      </Card>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
        <Link
          to="/requests"
          className="px-4 py-2.5 rounded-lg border border-border bg-card text-foreground text-xs font-semibold text-center hover:bg-muted"
        >
          {t.projects.cancel}
        </Link>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
        >
          {mutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{mutation.isPending ? c.submitting : c.submit}</span>
        </button>
      </div>
    </form>
  );
};
