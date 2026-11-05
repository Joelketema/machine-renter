import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useLanguage } from "@/context/LanguageContext";
import { renterRegisterSchema, RenterRegisterFormData } from "@/schemas";
import { RenterRegisterPayload } from "@/types/account";
import { useRenterRegisterMutation } from "@/services/api/mutations/useAuthMutations";
import {
  useGetBusinessSectors,
  useGetOrganizationTypes,
} from "@/services/api/queries/useAuthQueries";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { formatTypeName } from "@/utils/formatters";
import {
  Building2,
  User,
  Phone,
  MapPin,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const { data: serverSectors = [] } = useGetBusinessSectors();
  const { data: serverOrgTypes = [] } = useGetOrganizationTypes();

  const registerMutation = useRenterRegisterMutation();

  const businessSectors =
    serverSectors.length > 0
      ? serverSectors
      : [
          "Construction",
          "Mining_and_Quarry",
          "Manufacturing",
          "Agriculture",
          "Logistics_and_Transport",
          "Real_Estate",
          "Technology",
          "Energy",
          "Hotel_and_Hospitality",
          "Import_and_Export",
          "Wholesale",
          "Retail",
          "Other",
        ];

  const organizationTypes =
    serverOrgTypes.length > 0
      ? serverOrgTypes
      : ["Government", "Business", "NGO", "Other"];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RenterRegisterFormData>({
    resolver: zodResolver(renterRegisterSchema),
    defaultValues: {
      username: "",
      mobile: "",
      businessName: "",
      businessType: "Sole",
      organizationType: "Business",
      businessSector: "Construction",
      region: "Addis_Ababa",
      city: "",
      woreda: "",
      address: "",
    },
  });

  const onSubmit: SubmitHandler<RenterRegisterFormData> = async (data) => {
    try {
      const payload: RenterRegisterPayload = {
        username: data.username.trim(),
        mobile: data.mobile.trim(),
        password: "",
        email: "",
        businessName: (data.businessName || "").trim(),
        tin: "",
        businessType: data.businessType || "Sole",
        organizationType: data.organizationType || "Business",
        businessSector: data.businessSector || "Hotel_and_Hospitality",
        region: data.region || "Addis_Ababa",
        city: (data.city || "").trim(),
        woreda: (data.woreda || "").trim(),
        address: (data.address || "").trim(),
      };

      await registerMutation.mutateAsync(payload);
      toast.success(t.auth.register.successToast);
      navigate(`/confirm-mobile?mobile=${encodeURIComponent(payload.mobile)}`);
    } catch (err: any) {
      console.error("Renter registration error:", err);
      const msg = extractErrorMessage(err, t.auth.register.errorToast);
      toast.error(msg);
    }
  };

  const isLoading = registerMutation.isPending;

  return (
    <AuthLayout
      title={t.auth.register.title}
      subtitle={t.auth.register.subtitle}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Required Account Credentials */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-border">
            <User className="w-3.5 h-3.5 text-primary" />
            <span>{t.auth.register.credentialsSection}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {t.auth.register.usernameLabel}{" "}
                <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                autoFocus
                {...register("username")}
                placeholder={t.auth.register.usernamePlaceholder}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
              {errors.username && (
                <p className="text-[11px] text-destructive">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                {t.auth.register.mobileLabel}{" "}
                <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  {...register("mobile")}
                  placeholder={t.auth.register.mobilePlaceholder}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                />
              </div>
              {errors.mobile && (
                <p className="text-[11px] text-destructive">
                  {errors.mobile.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Business & Commercial Entity (Optional) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-border">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{t.auth.register.businessSection}</span>
            </h3>
            <span className="text-[10px] text-muted-foreground font-medium">
              {t.auth.register.optionalBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.businessNameLabel}
              </label>
              <input
                type="text"
                {...register("businessName")}
                placeholder={t.auth.register.businessNamePlaceholder}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.businessTypeLabel}
              </label>
              <select
                {...register("businessType")}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                <option value="Sole">
                  {t.auth.register.soleProprietorship}
                </option>
                <option value="PLC">{t.auth.register.plc}</option>
                <option value="SC">{t.auth.register.shareCompany}</option>
                <option value="Partnership">
                  {t.auth.register.partnership}
                </option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.industrySectorLabel}
              </label>
              <select
                {...register("businessSector")}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                {businessSectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {formatTypeName(sector)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.organizationTypeLabel}
              </label>
              <select
                {...register("organizationType")}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                {organizationTypes.map((org) => (
                  <option key={org} value={org}>
                    {formatTypeName(org)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Location Details (Optional) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-border">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{t.auth.register.locationSection}</span>
            </h3>
            <span className="text-[10px] text-muted-foreground font-medium">
              {t.auth.register.optionalBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.regionLabel}
              </label>
              <select
                {...register("region")}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                {ETHIOPIAN_REGIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.cityLabel}
              </label>
              <input
                type="text"
                {...register("city")}
                placeholder={t.auth.register.cityPlaceholder}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.woredaLabel}
              </label>
              <input
                type="text"
                {...register("woreda")}
                placeholder={t.auth.register.woredaPlaceholder}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                {t.auth.register.addressLabel}
              </label>
              <input
                type="text"
                {...register("address")}
                placeholder={t.auth.register.addressPlaceholder}
                className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.auth.register.registering}</span>
              </>
            ) : (
              <>
                <span>{t.auth.register.submitBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Link to Login */}
        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            {t.auth.register.alreadyHaveAccount}{" "}
            <Link
              to="/login"
              className="font-bold text-primary hover:underline transition-colors"
            >
              {t.auth.register.signInLink}
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
