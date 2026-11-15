import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { loginSchema, LoginFormData } from "@/schemas";
import { useLoginMutation } from "@/services/api/mutations/useAuthMutations";
import { User, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";
import { NotRegisteredError, isNotRegistered } from "@/services/auth/authService";

export const LoginPage: React.FC = () => {
  const { setPreAuth } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
    },
  });

  const loginMutation = useLoginMutation();

  const onSubmit = async (data: LoginFormData) => {
    try {
      const resData = await loginMutation.mutateAsync({
        username: data.username.trim(),
        password: "",
      });

      let jwtToken = "";
      if (typeof resData === "string") {
        jwtToken = resData.trim();
      } else if (resData && typeof resData === "object") {
        jwtToken =
          (resData as any).jwtToken ||
          (resData as any).token ||
          (resData as any).body?.jwtToken ||
          (resData as any).body?.token ||
          (resData as any).preAuthJwtToken ||
          (resData as any).jwt ||
          "";
      }

      if (jwtToken) {
        setPreAuth(jwtToken, data.username.trim());
        toast.success(t.auth.login.otpSentToast);
        navigate("/login/otp");
      } else {
        const errorMsg =
          typeof resData === "object" &&
          ((resData as any)?.message || (resData as any)?.error)
            ? (resData as any).message || (resData as any).error
            : t.auth.login.noTokenError;
        toast.error(errorMsg);
      }
    } catch (err: any) {
      if (err instanceof NotRegisteredError || isNotRegistered(err?.response?.status, err?.response?.data)) {
        toast.info(t.auth.login.notRegisteredToast);
        navigate(`/register?username=${encodeURIComponent(data.username.trim())}`);
        return;
      }
      console.error("Login mutation error:", err);
      const msg = extractErrorMessage(err, t.auth.login.invalidUsernameError);
      toast.error(msg);
    }
  };

  const isLoading = loginMutation.isPending;
  const showcase = t.auth.login.showcase;

  const leftShowcasePanel = (
    <div className="space-y-6">
      {/* Main Headline from Presentation Page 1 */}
      <div className="space-y-2.5">
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-snug">
          {showcase.headline}
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          {showcase.subheadline}
        </p>
      </div>

      {/* Opportunity Section from Presentation Page 2 */}
      <div className="pt-4 border-t border-white/15 space-y-2">
        <h3 className="text-sm sm:text-base font-bold text-[#f3b53f]">
          {showcase.opportunityTitle}
        </h3>
        <p className="text-xs text-slate-200 leading-relaxed">
          {showcase.opportunityBody}
        </p>
      </div>

      {/* 4 Benefits Grid from Presentation Page 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {showcase.benefits.map((item, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#f3b53f] text-slate-950 text-[11px] font-black flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <h4 className="text-xs font-bold text-white">{item.title}</h4>
            </div>
            <p className="text-[11px] text-slate-200 leading-relaxed pl-7">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Footer Brand Note from Presentation */}
      <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
        <div>
          <p className="font-black text-[#f3b53f] uppercase tracking-wider">
            {t.brand.name}
          </p>
          <p className="text-[11px] text-slate-300 mt-0.5">{showcase.tagline}</p>
        </div>
        <span className="text-[11px] font-semibold text-slate-300">
          machines.fetann.com
        </span>
      </div>
    </div>
  );

  return (
    <AuthLayout
      title={t.auth.login.title}
      subtitle={t.auth.login.subtitle}
      leftPanel={leftShowcasePanel}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Username Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="renter-username"
            className="text-xs font-bold text-foreground uppercase tracking-wider"
          >
            {t.auth.login.usernameLabel}
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="renter-username"
              type="text"
              autoFocus
              {...register("username")}
              placeholder={t.auth.login.usernamePlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground/60"
            />
          </div>
          {errors.username && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="login-submit-btn"
          disabled={isLoading}
          className="w-full mt-2 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.auth.login.verifying}</span>
            </>
          ) : (
            <>
              <span>{t.auth.login.submitBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="text-center pt-2 border-t border-border mt-4">
          <p className="text-xs text-muted-foreground">
            {t.auth.login.newRenterPrompt}{" "}
            <Link
              to="/register"
              className="font-bold text-primary hover:underline transition-colors"
            >
              {t.auth.login.registerLink}
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
