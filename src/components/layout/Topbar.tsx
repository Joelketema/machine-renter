import React from "react";
import { Link } from "react-router-dom";
import { Menu, Search, Globe } from "lucide-react";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useGetMyAccountDetail } from "@/services/api/queries/useAccountQueries";

interface TopbarProps {
  onOpenMobileNav: () => void;
  isSidebarCollapsed: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileNav,
  isSidebarCollapsed,
}) => {
  const { user } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { data: account } = useGetMyAccountDetail();

  const displayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    t.brand.role;

  return (
    <header
      className={`fixed top-0 right-0 z-20 h-16 border-b border-border bg-card transition-all duration-300 ${
        isSidebarCollapsed ? "lg:left-20" : "lg:left-64"
      } left-0 flex items-center justify-between px-4 sm:px-6`}
    >
      {/* Mobile Menu & Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={onOpenMobileNav}
          id="mobile-nav-toggle-btn"
          className="lg:hidden p-2 rounded-xl border border-border text-foreground hover:bg-muted"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-xs sm:max-w-sm hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            id="global-admin-search"
            placeholder={t.nav.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-muted/60 border border-border focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Language Switcher EN | አማ | 中文 */}
        <div
          className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-0.5 text-xs font-bold"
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

        {/* View Client Marketplace */}
      

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications Icon */}
        <NotificationBell />

        {/* User Pill (links to profile) */}
        <Link
          to="/profile"
          title={t.nav.settings}
          className="flex items-center gap-2.5 pl-2 border-l border-border/80 hover:opacity-80 transition-opacity"
        >
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center border border-primary/30">
              {displayName ? displayName.charAt(0).toUpperCase() : "R"}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-card"
              title={t.brand.active}
            />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-foreground leading-tight truncate max-w-[140px]">
              {displayName}
            </p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold leading-tight">
              {t.brand.active}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
};
