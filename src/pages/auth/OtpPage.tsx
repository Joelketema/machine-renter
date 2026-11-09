import React, { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { PRE_AUTH_TOKEN_KEY, TEMP_EMAIL_KEY } from "@/const";
import { otpSchema, OtpFormData } from "@/schemas";
import { useOtpMutation } from "@/services/api/mutations/useAuthMutations";
import {
  KeyRound,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";
import { belongsElsewhere, readLoginSession, redirectToPortal } from "@/utils/portalAuth";

export const OtpPage: React.FC = () => {
  const { preAuthJwtToken, tempEmail, login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const activePreAuth =
    preAuthJwtToken || sessionStorage.getItem(PRE_AUTH_TOKEN_KEY) || "";
  const displayAccount =
    tempEmail ||
    sessionStorage.getItem(TEMP_EMAIL_KEY) ||
    t.auth.otp.accountFallback;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const otpMutation = useOtpMutation();

  useEffect(() => {
    if (!activePreAuth) {
      toast.error(t.auth.otp.enterUsernameFirstToast);
      navigate("/login");
    }
  }, [activePreAuth, navigate, t.auth.otp.enterUsernameFirstToast]);

  const onSubmit = async (data: OtpFormData) => {
    try {
      const resData = await otpMutation.mutateAsync({
        jwtToken: activePreAuth,
        otp: data.otp.trim(),
      });

      let finalToken = "";
      let user = undefined;

      if (typeof resData === "string") {
        finalToken = resData.trim();
      } else if (resData && typeof resData === "object") {
        finalToken =
          (resData as any).token ||
          (resData as any).jwt ||
          (resData as any).jwtToken ||
          (resData as any).body?.token ||
          (resData as any).body?.jwt ||
          (resData as any).body?.jwtToken ||
          (resData as any).authorizedJwtToken ||
          (resData as any).access_token ||
          "";
        user = (resData as any).user || (resData as any).body?.user;
      }

      if (finalToken) {
        // LoginResponse (218): send owners, renters and suppliers to their own portal.
        const session = readLoginSession(resData);
        if (belongsElsewhere(session)) {
          const portal = t.auth.otp.portalNames[session.accountType];
          toast.success(t.auth.otp.redirectToast.split("{portal}").join(portal));
          redirectToPortal(session, displayAccount);
          return;
        }

        if (!user) {
          user = {
            name: session?.username || displayAccount,
            email: session?.username || displayAccount,
            role: "admin" as const,
            avatar: "/logo_mac.png",
          };
        }

        login(finalToken, user);
        toast.success(t.auth.otp.successToast);
        navigate("/");
      } else {
        const errorMsg =
          typeof resData === "object" &&
          ((resData as any)?.message || (resData as any)?.error)
            ? (resData as any).message || (resData as any).error
            : t.auth.otp.invalidOtpError;
        toast.error(errorMsg);
      }
    } catch (err: any) {
      console.error("OTP verification error:", err);
      const msg = extractErrorMessage(err, t.auth.otp.invalidOtpError);
      toast.error(msg);
    }
  };

  const isLoading = otpMutation.isPending;

  return (
    <AuthLayout
      title={t.auth.otp.title}
      subtitle={t.auth.otp.subtitle.replace("{account}", displayAccount)}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <span>{t.auth.otp.bannerText}</span>
        </div>

        {/* OTP Input */}
        <div className="space-y-2">
          <label
            htmlFor="otp-code-input"
            className="text-xs font-bold text-foreground uppercase tracking-wider"
          >
            {t.auth.otp.otpLabel}
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="otp-code-input"
              type="text"
              maxLength={8}
              {...register("otp")}
              placeholder={t.auth.otp.otpPlaceholder}
              autoFocus
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-muted/50 border border-border text-foreground text-center font-mono text-xl tracking-[0.25em] font-bold focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground/40 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
            />
          </div>
          {errors.otp && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.otp.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          id="confirm-otp-submit-btn"
          disabled={isLoading}
          className="w-full py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.auth.otp.verifying}</span>
            </>
          ) : (
            <>
              <span>{t.auth.otp.submitBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {/* Return to Sign in */}
        <div className="pt-2 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.auth.otp.returnToSignIn}</span>
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
