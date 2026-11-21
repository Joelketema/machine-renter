import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Settings,
  FolderKanban,
  ClipboardList,
  FileText,
  BarChart3,
  ChevronRight,
  LucideIcon,
  Sparkles,
  Plus,
} from "lucide-react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SupportBubble } from "@/components/support/SupportBubble";
import { PublicNotices } from "@/components/dashboard/PublicNotices";
import { BenefitsModal } from "@/components/dashboard/BenefitsModal";
import { RenterAlerts } from "@/components/dashboard/RenterAlerts";
import { useQueryClient } from "@tanstack/react-query";
import { RENTER_KEYS } from "@/services/api/queries/useRentRequestQueries";
import { useMyRentRequests } from "@/services/api/queries/useRentRequestQueries";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useGetMyAccountDetail } from "@/services/api/queries/useAccountQueries";

interface SectionLink {
  path: string;
  icon: LucideIcon;
  title: string;
  desc: string;
}

const SPLASH_KEY = "fetan_renter_seen_splash";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const {
    data: account,
    isLoading,
    refetch,
    isRefetching,
  } = useGetMyAccountDetail();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: requests = [], isLoading: isLoadingRequests } = useMyRentRequests();
  const [isBenefitsOpen, setIsBenefitsOpen] = useState(false);
  const [isSplashOpen, setIsSplashOpen] = useState(false);

  // Show the benefits once, the first time a renter opens the dashboard.
  useEffect(() => {
    if (isLoading) return;
    try {
      if (!localStorage.getItem(SPLASH_KEY)) setIsSplashOpen(true);
    } catch {
      // storage unavailable: skip the splash
    }
  }, [isLoading]);

  const closeBenefits = () => {
    if (isSplashOpen) {
      try {
        localStorage.setItem(SPLASH_KEY, "true");
      } catch {
        // ignore
      }
      setIsSplashOpen(false);
    }
    setIsBenefitsOpen(false);
  };

  const displayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    t.brand.role;

  const isAccountVerified =
    account?.registrationStatus === "APPROVED" ||
    (account as any)?.registrationStatus === "VERIFIED";

  const sections: SectionLink[] = [
    {
      path: "/projects",
      icon: FolderKanban,
      title: t.nav.projects,
      desc: t.dashboard.projectsDesc,
    },
    {
      path: "/requests",
      icon: ClipboardList,
      title: t.nav.requests,
      desc: t.dashboard.requestsDesc,
    },
    {
      path: "/contracts",
      icon: FileText,
      title: t.nav.contracts,
      desc: t.dashboard.contractsDesc,
    },
    {
      path: "/reports",
      icon: BarChart3,
      title: t.nav.reports,
      desc: t.dashboard.reportsDesc,
    },
  ];

  if (isLoading) {
    return <LoadingSpinner message={t.dashboard.loading} />;
  }

  return (
    <div className="space-y-6">
      {/* Announcements from the admin, first thing after login */}
      <PublicNotices audience="RENTER" />

      {/* Welcome Banner */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-base shrink-0">
              {displayName ? (
                displayName.charAt(0).toUpperCase()
              ) : (
                <Building2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
                  {t.dashboard.welcome}, {displayName}
                </h1>
                {account &&
                  (isAccountVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.status.verifiedRenter}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{t.status.pendingVerification}</span>
                    </span>
                  ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {account?.username ? `@${account.username}` : ""}
                {account?.username && (account?.region || account?.city)
                  ? " • "
                  : ""}
                {account?.region || account?.city
                  ? [account.city, account.region].filter(Boolean).join(", ")
                  : t.dashboard.subtitleFallback}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsBenefitsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#f3b53f]" />
              <span>{t.dashboard.whatMakesUsDifferent}</span>
            </button>

            <button
              onClick={() => {
                refetch();
                queryClient.invalidateQueries({ queryKey: ["mat"] });
                queryClient.invalidateQueries({ queryKey: RENTER_KEYS.requests });
              }}
              disabled={isRefetching}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`}
              />
              <span>{t.common.refresh}</span>
            </button>

            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{t.dashboard.accountSettings}</span>
            </Link>

            <Link
              to="/requests/new"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.dashboard.requestMachines}</span>
            </Link>
          </div>
        </div>
      </div>

      <RenterAlerts />

      {/* First-time renter callout (no requests yet) */}
      {!isLoadingRequests && requests.length === 0 && (
        <div className="p-4 sm:p-5 rounded-xl border border-primary/20 bg-primary/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#f3b53f]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-foreground">{t.dashboard.whyFetanTitle}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl leading-relaxed">{t.dashboard.whyFetanDesc}</p>
            </div>
          </div>
          <button
            onClick={() => setIsBenefitsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-card border border-border hover:bg-muted text-foreground shrink-0 transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f3b53f]" />
            <span>{t.dashboard.viewBenefits}</span>
          </button>
        </div>
      )}

      {/* Section shortcuts */}
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.path}
              to={section.path}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary/40 hover:bg-muted/40 transition-colors"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">
                  {section.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {section.desc}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground shrink-0" />
            </Link>
          );
        })}
      </div>

      <BenefitsModal
        isOpen={isBenefitsOpen || isSplashOpen}
        isSplash={isSplashOpen}
        onClose={closeBenefits}
        onRegisterClick={() => navigate("/requests/new")}
      />

      {/* Floating support chat (mobile only) */}
      <SupportBubble />
    </div>
  );
};
