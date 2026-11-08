import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { X, Sparkles, Plus, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

interface BenefitsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterClick?: () => void;
  isSplash?: boolean;
}

export const BenefitsModal: React.FC<BenefitsModalProps> = ({
  isOpen,
  onClose,
  onRegisterClick,
  isSplash = false,
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const showcase = t.auth.login.showcase;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal / Splash Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#f3b53f]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-foreground">
                  {isSplash ? t.dashboard.splashWelcomeBadge : t.dashboard.whatMakesUsDifferent}
                </h2>
                {isSplash && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f3b53f]/10 text-amber-600 dark:text-amber-400 border border-[#f3b53f]/20">
                    {t.dashboard.whatMakesUsDifferent}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {t.brand.name} • {showcase.tagline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label={t.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Hero Headline Box from Slide 1 */}
          <div className="rounded-xl bg-[#0b3b70] text-white p-5 space-y-2 border border-slate-800 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/10 text-[#f3b53f] border border-white/15">
                {t.dashboard.ourBenefits}
              </span>
              <span className="text-[11px] font-medium text-slate-300">
                renter.fetann.com
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-white leading-snug">
              {showcase.headline}
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              {showcase.subheadline}
            </p>
          </div>

          {/* Opportunity Section from Slide 2 */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
            <h4 className="text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{showcase.opportunityTitle}</span>
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed pl-5">
              {showcase.opportunityBody}
            </p>
          </div>

          {/* 4 Benefit Cards Grid from Slide 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {showcase.benefits.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card p-3.5 space-y-1.5 hover:border-primary/40 transition-colors shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-white text-[11px] font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <h5 className="text-xs font-bold text-foreground">
                    {item.title}
                  </h5>
                </div>
                <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed pl-7">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Modal / Splash Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-border bg-muted/20">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{showcase.tagline}</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted transition-colors text-center"
            >
              {isSplash ? t.dashboard.splashDismiss : t.common.close}
            </button>
            {onRegisterClick && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRegisterClick();
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isSplash ? t.dashboard.splashRequestFirst : t.dashboard.requestMachines}</span>
                <ArrowRight className="w-3 h-3 ml-0.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
