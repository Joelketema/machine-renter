import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff, Loader2, RefreshCw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  NOTIFICATION_KEYS,
  useNotifications,
  useUnseenNotificationCount,
} from "@/services/api/queries/useNotificationQueries";
import { AppNotification } from "@/types/notification";
import { notificationLink } from "@/utils/notificationLink";

const timeAgo = (iso: string | null | undefined, n: { justNow: string; minutes: string; hours: string; days: string }) => {
  if (!iso) return "";
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return n.justNow;
  if (mins < 60) return n.minutes.replace("{n}", String(mins));
  const hours = Math.round(mins / 60);
  if (hours < 24) return n.hours.replace("{n}", String(hours));
  const days = Math.round(hours / 24);
  if (days < 7) return n.days.replace("{n}", String(days));
  return new Date(then).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

/** Top-bar bell: unseen count badge and a dropdown of the latest notifications. */
export const NotificationBell: React.FC = () => {
  const { t } = useLanguage();
  const n = t.notifications;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data: unseen = 0 } = useUnseenNotificationCount();
  const { data: items = [], isLoading, isError, isFetching, refetch } = useNotifications(open);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Opening the list may mark items seen on the server, so refresh the badge once it has loaded.
  useEffect(() => {
    if (open && !isFetching) qc.invalidateQueries({ queryKey: NOTIFICATION_KEYS.unseen });
  }, [open, isFetching, qc]);

  const toggle = () => {
    if (!open) qc.invalidateQueries({ queryKey: NOTIFICATION_KEYS.list });
    setOpen((v) => !v);
  };

  const openItem = (item: AppNotification) => {
    const to = notificationLink(item);
    setOpen(false);
    if (to) navigate(to);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        id="notifications-button"
        onClick={toggle}
        className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground relative transition-colors"
        title={n.title}
        aria-label={unseen ? `${n.title} (${unseen})` : n.title}
        aria-expanded={open}
      >
        <Bell className="w-4 h-4" />
        {unseen > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-card">
            {unseen > 99 ? "99+" : unseen}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-full sm:mt-2 sm:w-96 z-50 rounded-xl border border-border bg-card shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold text-foreground">{n.title}</p>
              {unseen > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-bold">
                  {n.unseen.replace("{count}", String(unseen))}
                </span>
              )}
            </div>
            <button
              onClick={() => refetch()}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
              title={n.refresh}
              aria-label={n.refresh}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="max-h-[60vh] sm:max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : isError ? (
              <p className="px-4 py-8 text-center text-xs text-muted-foreground">{n.loadFailed}</p>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <BellOff className="w-6 h-6 mx-auto mb-2 text-muted-foreground/60" />
                <p className="text-xs text-muted-foreground">{n.empty}</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => {
                  const fresh = item.seen === false;
                  const clickable = !!notificationLink(item);
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => openItem(item)}
                        className={`w-full text-left flex gap-3 px-4 py-3 transition-colors ${
                          fresh ? "bg-primary/5" : ""
                        } ${clickable ? "hover:bg-muted/50 cursor-pointer" : "cursor-default"}`}
                      >
                        <span
                          className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${fresh ? "bg-primary" : "bg-transparent"}`}
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className={`text-xs text-foreground ${fresh ? "font-bold" : "font-semibold"}`}>
                              {item.title || n.untitled}
                            </span>
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                              {timeAgo(item.createdDt, n)}
                            </span>
                          </span>
                          {item.message && (
                            <span className="block text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                              {item.message}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
