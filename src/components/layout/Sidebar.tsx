import React, { useState } from "react";
import { createPortal } from "react-dom";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ShieldCheck,
  FolderKanban,
  ClipboardList,
  FileText,
  BarChart3,
  LifeBuoy,
  Boxes,
  Inbox,
  Tag,
} from "lucide-react";
import { useMT } from "@/materials/text";
import { useActiveMaterialContracts, usePendingQuoteRequests } from "@/materials/api";
import { CountBadge } from "@/materials/ui";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useGetMyAccountDetail } from "@/services/api/queries/useAccountQueries";
import { SupportModal } from "@/components/support/SupportModal";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: number;
  badgeTone?: "alert" | "good";
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
}) => {
  const { user, logout } = useAuth();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const { t } = useLanguage();
  const mt = useMT();
  const { data: pendingQuotes = 0 } = usePendingQuoteRequests();
  const { data: activeContracts = 0 } = useActiveMaterialContracts();
  const { data: account } = useGetMyAccountDetail();
  const navigate = useNavigate();
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const displayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    t.brand.role;

  const displaySubtitle =
    (account?.username ? `@${account.username}` : "") ||
    account?.mobile ||
    user?.email ||
    "";

  const menuItems: MenuItem[] = [
    {
      label: t.nav.dashboard,
      path: "/",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: t.nav.projects,
      path: "/projects",
      icon: FolderKanban,
    },
    {
      label: t.nav.requests,
      path: "/requests",
      icon: ClipboardList,
    },
    {
      label: t.nav.contracts,
      path: "/contracts",
      icon: FileText,
    },
    { label: mt.nav.requests, path: "/material-requests", icon: Boxes },
    { label: mt.nav.quoteRequests, path: "/quotation-requests", icon: Inbox, badge: pendingQuotes },
    { label: mt.nav.quotes, path: "/material-quotations", icon: Tag, badge: activeContracts, badgeTone: "good" },
    {
      label: t.nav.reports,
      path: "/reports",
      icon: BarChart3,
    },
    {
      label: t.nav.settings,
      path: "/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen transition-all duration-300 border-r border-border bg-card hidden md:flex flex-col justify-between ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border/80">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-muted/60 border border-border flex items-center justify-center p-1.5 flex-shrink-0">
              <img
                src="/logo_mac.png"
                alt={t.brand.name}
                className="w-full h-full object-contain"
              />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-amber-500" /> {t.brand.role}
                </span>
                <p className="text-sm font-black text-foreground truncate tracking-tight">
                  {t.brand.name}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Menu Navigation */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-white font-bold"
                      : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  } ${isCollapsed ? "justify-center px-2" : ""}`
                }
                title={isCollapsed ? item.label : undefined}
              >
                <span className="relative flex-shrink-0">
                  <Icon className="w-4 h-4" />
                  {isCollapsed && <CountBadge n={item.badge} tone={item.badgeTone} dot />}
                </span>
                {!isCollapsed && <span>{item.label}</span>}
                {!isCollapsed && <CountBadge n={item.badge} tone={item.badgeTone} />}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-border/80 space-y-2">
        <button
          type="button"
          onClick={() => setIsSupportOpen(true)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all ${
            isCollapsed ? "justify-center px-2" : ""
          }`}
          title={isCollapsed ? t.support.nav : undefined}
        >
          <LifeBuoy className="w-4 h-4 flex-shrink-0" />
          {!isCollapsed && <span>{t.support.nav}</span>}
        </button>
        <div
          className={`flex items-center gap-3 p-2 rounded-xl bg-muted/40 border border-border ${
            isCollapsed ? "justify-center p-1.5" : ""
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
            {displayName ? displayName[0].toUpperCase() : "R"}
          </div>

          {!isCollapsed && (
            <div className="flex-1 truncate">
              <p className="text-xs font-bold text-foreground truncate">
                {displayName}
              </p>
              {displaySubtitle && (
                <p className="text-[11px] text-muted-foreground truncate">
                  {displaySubtitle}
                </p>
              )}
            </div>
          )}

          {!isCollapsed && (
            <button
              onClick={() => setIsLogoutOpen(true)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              title={t.brand.signOut}
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
      {isLogoutOpen &&
        createPortal(
          <ConfirmationModal
            isOpen
            onClose={() => setIsLogoutOpen(false)}
            onConfirm={handleLogout}
            title={t.brand.signOutConfirmTitle}
            description={t.brand.signOutConfirmDesc}
            confirmText={t.brand.signOutConfirmBtn}
            cancelText={t.common.cancel}
            variant="danger"
          />,
          document.body
        )}
    </aside>
  );
};
