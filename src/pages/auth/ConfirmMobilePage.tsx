import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useLanguage } from "@/context/LanguageContext";
import { confirmMobileSchema, ConfirmMobileFormData } from "@/schemas";
import {
  useConfirmMobileMutation,
  useGenerateMobileOtpMutation,
} from "@/services/api/mutations/useAuthMutations";
import {
  Smartphone,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";
import { useAuth } from "@/context/AuthContext";
import { belongsElsewhere, readLoginSession, redirectToPortal } from "@/utils/portalAuth";

export const ConfirmMobilePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { mobile: paramMobile, otp: paramOtp } = useParams<{
    mobile?: string;
    otp?: string;
  }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { login } = useAuth();

  const initialMobile =
    paramMobile ||
    searchParams.get("mobile") ||
    localStorage.getItem("zmachineRenter_tempMobile") ||
    "";
  const initialOtp = paramOtp || searchParams.get("otp") || "";

  const [resendCooldown, setResendCooldown] = useState(0);
  const autoSubmittedRef = useRef(false);

  const confirmMutation = useConfirmMobileMutation();

  // After a confirmed mobile the API may sign the account in (LoginResponse, 218).
  const finishConfirm = (resData: any) => {
    localStorage.removeItem("zmachineRenter_tempMobile");
    const session = readLoginSession(resData);
    if (belongsElsewhere(session)) {
      const portal = t.auth.otp.portalNames[session.accountType];
      toast.success(t.auth.otp.redirectToast.split("{portal}").join(portal));
      redirectToPortal(session);
      return;
    }
    if (session) {
      login(session.jwtToken, {
        name: session.username || "Fetann Machine",
        email: session.username || "",
        role: "admin",
        avatar: "/logo_mac.png",
      });
      toast.success(t.auth.otp.successToast);
      navigate("/", { replace: true });
      return;
    }
    toast.success(t.auth.confirmMobile.successToast);
    navigate("/login");
  };
  const generateOtpMutation = useGenerateMobileOtpMutation();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ConfirmMobileFormData>({
    resolver: zodResolver(confirmMobileSchema),
    defaultValues: {
      mobile: initialMobile,
      otp: initialOtp,
    },
  });

  const currentMobile = watch("mobile") || initialMobile;

  useEffect(() => {
    if (paramMobile) {
      setValue("mobile", paramMobile);
    }
    if (paramOtp) {
      setValue("otp", paramOtp);
    }
  }, [paramMobile, paramOtp, setValue]);

  useEffect(() => {
    if (
      !autoSubmittedRef.current &&
      initialMobile.trim() &&
      initialOtp.trim()
    ) {
      autoSubmittedRef.current = true;
      confirmMutation
        .mutateAsync({
          mobile: initialMobile.trim(),
          otp: initialOtp.trim(),
        })
        .then(finishConfirm)
        .catch((err: any) => {
          console.error("Auto mobile confirm error:", err);
          const msg = extractErrorMessage(err, t.auth.confirmMobile.errorToast);
          toast.error(msg);
        });
    }
  }, [initialMobile, initialOtp, confirmMutation, navigate, t]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleResendOtp = async () => {
    const mob = currentMobile.trim();
    if (!mob || mob.length < 9) {
      toast.error(t.auth.confirmMobile.invalidMobileToast);
      return;
    }

    try {
      await generateOtpMutation.mutateAsync(mob);
      toast.success(t.auth.confirmMobile.otpResentToast);
      setResendCooldown(60);
    } catch (err: any) {
      console.error("Generate OTP error:", err);
      const msg = extractErrorMessage(err, t.auth.confirmMobile.otpResendError);
      toast.error(msg);
    }
  };

  const onSubmit = async (data: ConfirmMobileFormData) => {
    try {
      const resData = await confirmMutation.mutateAsync({
        mobile: data.mobile.trim(),
        otp: data.otp.trim(),
      });
      finishConfirm(resData);
    } catch (err: any) {
      console.error("Mobile confirm error:", err);
      const msg = extractErrorMessage(err, t.auth.confirmMobile.errorToast);
      toast.error(msg);
    }
  };

  const isLoading = confirmMutation.isPending;

  return (
    <AuthLayout
      title={t.auth.confirmMobile.title}
      subtitle={t.auth.confirmMobile.subtitle}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-2.5">
          <Smartphone className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{t.auth.confirmMobile.bannerText}</span>
        </div>

        {/* Mobile Number */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground uppercase tracking-wider">
            {t.auth.confirmMobile.mobileLabel}
          </label>
          <input
            type="text"
            {...register("mobile")}
            placeholder={t.auth.confirmMobile.mobilePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {errors.mobile && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.mobile.message}
            </p>
          )}
        </div>

        {/* OTP Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground uppercase tracking-wider">
            {t.auth.confirmMobile.otpLabel}
          </label>
          <div className="relative">
            <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              autoFocus
              maxLength={8}
              {...register("otp")}
              placeholder={t.auth.confirmMobile.otpPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm font-mono tracking-widest focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          {errors.otp && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.otp.message}
            </p>
          )}
        </div>

        {/* Resend / Regenerate OTP Row */}
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-muted-foreground">
            {t.auth.confirmMobile.didntReceivePrompt}
          </span>
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={resendCooldown > 0 || generateOtpMutation.isPending}
            className="font-bold text-primary hover:underline disabled:opacity-50 disabled:no-underline flex items-center gap-1.5"
          >
            {generateOtpMutation.isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t.auth.confirmMobile.sendingCode}</span>
              </>
            ) : resendCooldown > 0 ? (
              <span>
                {t.auth.confirmMobile.resendIn.replace(
                  "{seconds}",
                  String(resendCooldown)
                )}
              </span>
            ) : (
              <span>{t.auth.confirmMobile.resendCode}</span>
            )}
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.auth.confirmMobile.verifying}</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.auth.confirmMobile.submitBtn}</span>
            </>
          )}
        </button>

        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            {t.auth.confirmMobile.alreadyVerified}{" "}
            <Link
              to="/login"
              className="font-bold text-primary hover:underline"
            >
              {t.auth.confirmMobile.signInLink}
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
