import React, { useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFieldArray, useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { RequestItemFields, fieldClass } from "@/components/register/RequestItemFields";
import { useLanguage } from "@/context/LanguageContext";
import { renterRegisterSchema, RenterRegisterFormData, RegisterRequestItemFormData } from "@/schemas";
import { RenterRegisterPayload } from "@/types/account";
import { PAYMENT_TERMS, RentalRequestCreatePayload, RentalRequestItemPayload } from "@/types/rentRequest";
import { useRenterRegisterMutation } from "@/services/api/mutations/useAuthMutations";
import { usePublicMachineModels, usePublicSubClassifications } from "@/services/api/queries/useCatalogQueries";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { User, Phone, MapPin, ArrowRight, Loader2, Plus, ClipboardList, Truck, Wrench } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

const newUuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });

const todayISO = () => new Date().toISOString().slice(0, 10);

const HOURS_BY_SHIFT: Record<string, number> = {
  SINGLE_SHIFT: 8,
  DOUBLE_SHIFT: 16,
  TRIPLE_SHIFT: 24,
  CONTINUOUS_24_HOUR: 24,
};

const daysBetween = (start: string, end: string) =>
  Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86_400_000) + 1;

const emptyItem = (subClassificationId = "", machineModelId = ""): RegisterRequestItemFormData => ({
  category: "",
  subClassificationId,
  machineModelId,
  quantity: "1",
  billingUnit: "PER_DAY",
  shiftType: "SINGLE_SHIFT",
  expectedStartDate: todayISO(),
  expectedEndDate: "",
  endDateUnknown: false,
  remarks: "",
});

const toItemPayload = (i: RegisterRequestItemFormData): RentalRequestItemPayload => {
  const hasEnd = !i.endDateUnknown && Boolean(i.expectedEndDate);
  return {
    subClassificationId: Number(i.subClassificationId),
    machineModelId: i.machineModelId ? Number(i.machineModelId) : null,
    quantity: Number(i.quantity),
    billingUnit: i.billingUnit,
    rentalDuration: hasEnd
      ? {
          durationType: "FIXED",
          value: daysBetween(i.expectedStartDate, i.expectedEndDate),
          unit: "DAY",
          startDate: i.expectedStartDate,
          endDate: i.expectedEndDate,
          flexibleEndDate: false,
        }
      : { durationType: "OPEN_ENDED", startDate: i.expectedStartDate, flexibleEndDate: true },
    operatingCondition: {
      shiftType: i.shiftType,
      workingHoursPerDay: HOURS_BY_SHIFT[i.shiftType],
    },
    expectedStartDate: i.expectedStartDate,
    expectedEndDate: hasEnd ? i.expectedEndDate : undefined,
    remarks: i.remarks.trim() || undefined,
    uuid: newUuid(),
  };
};

const SERVICE_FIELDS = [
  "requiresOperator",
  "operatorFoodProvided",
  "operatorResidentProvided",
  "fuelProvided",
  "transportationRequired",
] as const;

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string; badge?: string }> = ({ icon, title, badge }) => (
  <div className="flex items-center justify-between pb-1 border-b border-border">
    <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
      {icon}
      <span>{title}</span>
    </h3>
    {badge && <span className="text-[10px] text-muted-foreground font-medium">{badge}</span>}
  </div>
);

const Required = () => <span className="text-destructive">*</span>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const r = t.auth.register;
  const registerMutation = useRenterRegisterMutation();

  // Links from the public site (fetann.com) can preselect a machine:
  //   /register?subClassificationId=12&machineModelId=34   or   /register?request=1
  const [searchParams] = useSearchParams();
  const presetType = searchParams.get("subClassificationId") || "";
  const presetModel = searchParams.get("machineModelId") || "";
  const startWithRequest = Boolean(presetType) || searchParams.get("request") === "1";

  const errorText = (key?: string) =>
    key ? (r.errors as Record<string, string>)[key] || key : undefined;

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<RenterRegisterFormData>({
    resolver: zodResolver(renterRegisterSchema),
    defaultValues: {
      username: "",
      mobile: "",
      businessName: "",
      email: "",
      region: "Addis_Ababa",
      city: "",
      address: "",
      includeRequest: startWithRequest,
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
      items: startWithRequest ? [emptyItem(presetType, presetModel)] : [],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({ control, name: "items" });
  const includeRequest = watch("includeRequest");
  const requiresOperator = watch("requiresOperator");

  const { data: subClassifications = [], isLoading: isLoadingTypes, isError: typesError } =
    usePublicSubClassifications(includeRequest);
  const { data: models = [] } = usePublicMachineModels(includeRequest);

  // A preset type is only kept if it exists in the catalog.
  const presetChecked = useRef(false);
  useEffect(() => {
    if (presetChecked.current || !presetType || subClassifications.length === 0) return;
    presetChecked.current = true;
    if (!subClassifications.some((s) => String(s.id) === presetType)) {
      setValue("items.0.subClassificationId", "");
      setValue("items.0.machineModelId", "");
    }
  }, [presetType, subClassifications, setValue]);

  // The project defaults to the renter's region/city (still editable).
  const region = watch("region");
  const city = watch("city");
  useEffect(() => {
    setValue("projectRegion", region);
  }, [region, setValue]);
  useEffect(() => {
    setValue("projectCity", city);
  }, [city, setValue]);

  // Operator food/housing only matter when an operator is requested.
  useEffect(() => {
    if (!requiresOperator) {
      setValue("operatorFoodProvided", false);
      setValue("operatorResidentProvided", false);
    }
  }, [requiresOperator, setValue]);

  const toggleRequest = (on: boolean) => {
    setValue("includeRequest", on);
    replace(on ? [emptyItem()] : []);
  };

  const onSubmit: SubmitHandler<RenterRegisterFormData> = async (d) => {
    let request: RentalRequestCreatePayload | undefined;
    if (d.includeRequest) {
      request = {
        projectName: d.projectName.trim(),
        projectDescription: d.projectDescription.trim() || undefined,
        projectCountry: "Ethiopia",
        projectRegion: d.projectRegion,
        projectCity: d.projectCity.trim() || undefined,
        projectWoreda: d.projectWoreda.trim() || undefined,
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
    }

    const payload: RenterRegisterPayload = {
      username: d.username.trim(),
      mobile: d.mobile.trim(),
      businessName: d.businessName.trim(),
      email: d.email.trim() || undefined,
      region: d.region,
      city: d.city.trim() || undefined,
      address: d.address.trim() || undefined,
      // Renters sign in with an OTP; the API still expects the field.
      password: "",
      ...(request ? { request } : {}),
    };

    try {
      await registerMutation.mutateAsync(payload);
      toast.success(request ? r.successWithRequestToast : r.successToast);
      navigate(`/confirm-mobile?mobile=${encodeURIComponent(payload.mobile)}`);
    } catch (err: any) {
      console.error("Renter registration error:", err);
      toast.error(extractErrorMessage(err, r.errorToast));
    }
  };

  const isLoading = registerMutation.isPending;

  return (
    <AuthLayout title={r.title} subtitle={r.subtitle} wide>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* 1. Account */}
        <div className="space-y-3">
          <SectionTitle icon={<User className="w-3.5 h-3.5 text-primary" />} title={r.accountSection} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {r.usernameLabel} <Required />
              </label>
              <input type="text" autoFocus {...register("username")} placeholder={r.usernamePlaceholder} className={fieldClass} />
              {errors.username && <p className="text-[11px] text-destructive">{errorText(errors.username.message)}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {r.mobileLabel} <Required />
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="tel"
                  inputMode="numeric"
                  {...register("mobile")}
                  placeholder={r.mobilePlaceholder}
                  className={`${fieldClass} pl-9`}
                />
              </div>
              {errors.mobile ? (
                <p className="text-[11px] text-destructive">{errorText(errors.mobile.message)}</p>
              ) : (
                <p className="text-[11px] text-muted-foreground">{r.mobileHint}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {r.businessNameLabel} <Required />
              </label>
              <input type="text" {...register("businessName")} placeholder={r.businessNamePlaceholder} className={fieldClass} />
              {errors.businessName && <p className="text-[11px] text-destructive">{errorText(errors.businessName.message)}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {r.emailLabel} <span className="text-[10px] text-muted-foreground">({r.optionalBadge})</span>
              </label>
              <input type="email" {...register("email")} placeholder={r.emailPlaceholder} className={fieldClass} />
              {errors.email && <p className="text-[11px] text-destructive">{errorText(errors.email.message)}</p>}
            </div>
          </div>
        </div>

        {/* 2. Location */}
        <div className="space-y-3">
          <SectionTitle icon={<MapPin className="w-3.5 h-3.5 text-muted-foreground" />} title={r.regionLabel} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {r.regionLabel} <Required />
              </label>
              <select {...register("region")} className={fieldClass}>
                {ETHIOPIAN_REGIONS.map((reg) => (
                  <option key={reg.value} value={reg.value}>
                    {reg.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">{r.cityLabel}</label>
              <input type="text" {...register("city")} placeholder={r.cityPlaceholder} className={fieldClass} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">{r.addressLabel}</label>
              <input type="text" {...register("address")} placeholder={r.addressPlaceholder} className={fieldClass} />
            </div>
          </div>
        </div>

        {/* 3. Optional rental request */}
        <div className="rounded-lg border border-border bg-muted/30 p-3 sm:p-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeRequest}
              onChange={(e) => toggleRequest(e.target.checked)}
              className="accent-primary mt-0.5 w-4 h-4"
            />
            <span>
              <span className="block text-sm font-bold text-foreground">{r.requestToggle}</span>
              <span className="block text-xs text-muted-foreground mt-0.5">{r.requestToggleHint}</span>
            </span>
          </label>
        </div>

        {includeRequest && (
          <>
            {/* Project */}
            <div className="space-y-3">
              <SectionTitle icon={<ClipboardList className="w-3.5 h-3.5 text-primary" />} title={r.projectSection} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">
                    {r.projectNameLabel} <Required />
                  </label>
                  <input type="text" {...register("projectName")} placeholder={r.projectNamePlaceholder} className={fieldClass} />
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
                  <input type="text" {...register("projectCity")} placeholder={r.cityPlaceholder} className={fieldClass} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">{r.woredaLabel}</label>
                  <input type="text" {...register("projectWoreda")} placeholder={r.woredaPlaceholder} className={fieldClass} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">
                    {r.purposeLabel} <Required />
                  </label>
                  <textarea
                    {...register("purpose")}
                    rows={2}
                    placeholder={r.purposePlaceholder}
                    className={`${fieldClass} resize-none`}
                  />
                  {errors.purpose && <p className="text-[11px] text-destructive">{errorText(errors.purpose.message)}</p>}
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">{r.projectDescriptionLabel}</label>
                  <textarea {...register("projectDescription")} rows={2} className={`${fieldClass} resize-none`} />
                </div>
              </div>
            </div>

            {/* Machines */}
            <div className="space-y-3">
              <SectionTitle icon={<Truck className="w-3.5 h-3.5 text-primary" />} title={r.machinesSection} />
              {typesError && <p className="text-[11px] text-destructive">{r.typesLoadError}</p>}
              {fields.map((field, index) => (
                <RequestItemFields
                  key={field.id}
                  index={index}
                  control={control}
                  register={register}
                  setValue={setValue}
                  errors={errors}
                  subClassifications={subClassifications}
                  models={models}
                  isLoadingTypes={isLoadingTypes}
                  canRemove={fields.length > 1}
                  onRemove={() => remove(index)}
                  errorText={errorText}
                />
              ))}
              {(errors.items?.message || errors.items?.root?.message) && (
                <p className="text-[11px] text-destructive">
                  {errorText(errors.items?.message || errors.items?.root?.message)}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  // New rows start from the previous row's dates, which are usually the same.
                  const last = getValues("items").at(-1);
                  append({
                    ...emptyItem(),
                    ...(last
                      ? {
                          expectedStartDate: last.expectedStartDate,
                          expectedEndDate: last.expectedEndDate,
                          endDateUnknown: last.endDateUnknown,
                        }
                      : {}),
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-dashed border-border text-foreground hover:bg-muted"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{r.addMachine}</span>
              </button>
            </div>

            {/* Services & payment */}
            <div className="space-y-3">
              <SectionTitle icon={<Wrench className="w-3.5 h-3.5 text-primary" />} title={r.servicesSection} />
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
                    {PAYMENT_TERMS.map((p) => (
                      <option key={p} value={p}>
                        {r.paymentTerms[p]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">{r.specialInstructionsLabel}</label>
                  <textarea {...register("specialInstructions")} rows={2} className={`${fieldClass} resize-none`} />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{r.registering}</span>
              </>
            ) : (
              <>
                <span>{includeRequest ? r.submitWithRequestBtn : r.submitBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            {r.alreadyHaveAccount}{" "}
            <Link to="/login" className="font-bold text-primary hover:underline transition-colors">
              {r.signInLink}
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
