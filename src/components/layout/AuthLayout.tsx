import React from "react";
import { PortalBackdrop } from "./PortalBackdrop";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/context/LanguageContext";
import { TelegramFab } from "@/components/support/TelegramLink";
import { Shield, Globe, ArrowLeft } from "lucide-react";

// Public landing site the portals link back to.
const LANDING_URL = import.meta.env.VITE_LANDING_URL || "https://fetann.com";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  leftPanel?: React.ReactNode;
  // Wider single-column card, for long forms like registration.
  wide?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  leftPanel,
  wide,
}) => {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="min-h-screen relative isolate bg-background text-foreground flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <PortalBackdrop />
      {/* Back to the public site, top-left */}
      <a
        href={LANDING_URL}
        className="absolute top-5 left-5 z-10 inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{t.auth.backToSite}</span>
        <span className="sm:hidden">fetann.com</span>
      </a>

      {/* Language switcher & Theme toggle top-right */}
      <div className="absolute top-5 right-5 flex items-center gap-2 z-10">
        <div
          className="inline-flex items-center rounded-xl border border-border bg-card p-0.5 text-xs font-bold"
          role="group"
          aria-label="Language switcher"
        >
          <Globe className="w-3.5 h-3.5 text-muted-foreground ml-2 mr-1 hidden sm:inline-block" />
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              lang === "en"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("am")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              lang === "am"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            አማ
          </button>
          <button
            type="button"
            onClick={() => setLang("zh")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              lang === "zh"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            中文
          </button>
        </div>

        <ThemeToggle />
      </div>

      <div
        className={`w-full ${
          leftPanel ? "max-w-5xl" : wide ? "max-w-3xl" : "max-w-md"
        } mx-auto space-y-6 pt-12 sm:pt-0`}
      >
        {/* Brand header (shown above card when single column, or on mobile) */}
        {!leftPanel && (
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center p-2.5">
              <img
                src="/logo_mac.png"
                alt={t.brand.name}
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-sm font-bold text-foreground tracking-tight">
              {t.brand.name}
            </p>
          </div>
        )}

        {/* Card */}
        {leftPanel ? (
          <div className="rounded-2xl border border-border bg-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Side: Benefits / Presentation Showcase */}
            <div className="lg:col-span-7 bg-[#0b3b70] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
              {leftPanel}
            </div>

            {/* Right Side: Form */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-6 bg-card">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-muted/60 border border-border flex items-center justify-center p-2 shrink-0">
                  <img
                    src="/logo_mac.png"
                    alt={t.brand.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    {t.brand.name}
                  </p>
                  <h2 className="text-lg font-bold text-foreground tracking-tight">
                    {title}
                  </h2>
                </div>
              </div>

              {subtitle && (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {subtitle}
                </p>
              )}

              {children}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-foreground tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
            </div>

            {children}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="w-3.5 h-3.5 text-muted-foreground" />
          <span>{t.auth.footerNote}</span>
        </div>
      </div>

      {/* Chat on Telegram, also before signing in */}
      <TelegramFab label={t.support.telegramButton} placement="auth" />
    </div>
  );
};
