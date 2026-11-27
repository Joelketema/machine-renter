import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { BadgeTone, CountBadge } from "@/materials/ui";

type Icon = React.ComponentType<{ className?: string }>;
type Tone = BadgeTone;

export interface NavItem {
  label: string;
  path: string;
  icon: Icon;
  exact?: boolean;
  badge?: number;
  badgeTone?: Tone;
}

export interface NavGroup {
  label: string;
  icon: Icon;
  children: NavItem[];
  /** Shown on the group heading, open or closed. */
  badge?: number;
  badgeTone?: Tone;
}

export type NavEntry = NavItem | NavGroup;

const isGroup = (e: NavEntry): e is NavGroup => "children" in e;
const onPath = (pathname: string, path: string) => pathname === path || pathname.startsWith(`${path}/`);

/** Sidebar menu with collapsible groups and count badges. Labels with a count turn bold. */
export const NavTree: React.FC<{ entries: NavEntry[]; isCollapsed: boolean }> = ({ entries, isCollapsed }) => {
  const { pathname } = useLocation();
  // Groups start closed and open only when their heading is clicked.
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  const item = (it: NavItem) => {
    const Icon = it.icon;
    const hot = (it.badge ?? 0) > 0;
    return (
      <NavLink
        key={it.path}
        to={it.path}
        end={it.exact}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all ${
            isActive
              ? "bg-primary text-white font-bold"
              : `${hot ? "text-foreground font-bold" : "text-muted-foreground font-semibold"} hover:bg-muted/80 hover:text-foreground`
          } ${isCollapsed ? "justify-center px-2" : ""}`
        }
        title={isCollapsed ? it.label : undefined}
      >
        <span className="relative flex-shrink-0">
          <Icon className="w-4 h-4" />
          {isCollapsed && <CountBadge n={it.badge} tone={it.badgeTone} dot />}
        </span>
        {!isCollapsed && <span className="truncate">{it.label}</span>}
        {!isCollapsed && <CountBadge n={it.badge} tone={it.badgeTone} />}
      </NavLink>
    );
  };

  return (
    <>
      {entries.map((e) => {
        if (!isGroup(e)) return item(e);
        if (isCollapsed)
          return (
            <div key={e.label} className="space-y-1 py-1 border-y border-border/60">
              {e.children.map(item)}
            </div>
          );
        const GroupIcon = e.icon;
        const open = Boolean(opened[e.label]);
        const active = e.children.some((c) => onPath(pathname, c.path));
        const hot = (e.badge ?? 0) > 0;
        return (
          <div key={e.label}>
            <button
              type="button"
              onClick={() => setOpened((s) => ({ ...s, [e.label]: !open }))}
              aria-expanded={open}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all hover:bg-muted/80 ${
                active && !open
                  ? "bg-primary/10 text-primary font-bold"
                  : active || hot
                    ? "text-foreground font-bold"
                    : "text-muted-foreground font-semibold hover:text-foreground"
              }`}
            >
              <GroupIcon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{e.label}</span>
              <CountBadge n={e.badge} tone={e.badgeTone} />
              <ChevronDown className={`w-3.5 h-3.5 flex-shrink-0 ${hot ? "" : "ml-auto"} transition-transform ${open ? "" : "-rotate-90"}`} />
            </button>
            {open && <div className="mt-1 ml-4 pl-2 border-l border-border space-y-1">{e.children.map(item)}</div>}
          </div>
        );
      })}
    </>
  );
};
