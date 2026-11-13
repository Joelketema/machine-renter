import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  FileText,
  BarChart3,
  Boxes,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMT } from "@/materials/text";

export const MobileNav: React.FC = () => {
  const { t } = useLanguage();
  const mt = useMT();

  const navItems = [
    { label: t.nav.dashboardShort, path: "/", icon: LayoutDashboard },
    { label: t.nav.projects, path: "/projects", icon: FolderKanban },
    { label: t.nav.requests, path: "/requests", icon: ClipboardList },
    { label: t.nav.contracts, path: "/contracts", icon: FileText },
    { label: mt.nav.short, path: "/material-requests", icon: Boxes },
    { label: t.nav.reports, path: "/reports", icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border flex items-center justify-around py-1.5 px-2 safe-area-bottom md:hidden">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all ${
                isActive
                  ? "text-primary font-bold"
                  : "text-muted-foreground hover:text-foreground font-medium"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1 rounded-lg transition-colors ${
                    isActive ? "bg-primary/10 text-primary" : ""
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[64px]">
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};
