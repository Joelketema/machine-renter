import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Megaphone, X } from "lucide-react";
import { apiClient } from "@/services/api/apiClient";
import { useLanguage } from "@/context/LanguageContext";

/** PublicNotificationEntity (POST public/notification/list) */
interface PublicNotice {
  id: number;
  title: string;
  message: string;
  imgUrl?: string | null;
  // AccountTypeEnum; empty means everyone.
  account?: string | null;
  createdAt?: string;
  expired?: boolean;
}

type Audience = "OWNER" | "RENTER" | "SUPPLIER";

const TEXT = {
  en: { heading: "Announcements", close: "Close", more: "Read more", less: "Show less", showMore: (n: number) => `Show ${n} more` },
  am: { heading: "ማስታወቂያዎች", close: "ዝጋ", more: "ተጨማሪ ያንብቡ", less: "ያነሰ አሳይ", showMore: (n: number) => `ተጨማሪ ${n} አሳይ` },
  zh: { heading: "公告", close: "关闭", more: "展开更多", less: "收起", showMore: (n: number) => `再显示 ${n} 条` },
};

const VISIBLE = 3;
const DISMISSED_KEY = "fetann.publicNotices.closed";

const listOf = (data: any): PublicNotice[] =>
  Array.isArray(data) ? data : Array.isArray(data?.result) ? data.result : Array.isArray(data?.content) ? data.content : [];

// Closed notices stay hidden for this session only; they show again at the next login.
const readClosed = (): number[] => {
  try {
    return JSON.parse(sessionStorage.getItem(DISMISSED_KEY) || "[]");
  } catch {
    return [];
  }
};
const writeClosed = (ids: number[]) => {
  try {
    sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
};

/** Picture of a notice; takes no space when there is none or it fails to load. */
const NoticeImage: React.FC<{ src?: string | null }> = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (!src || !src.trim() || failed) return null;
  return (
    <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden border border-border bg-muted/40">
      <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className="w-full h-full object-cover" />
    </div>
  );
};

const NoticeItem: React.FC<{ notice: PublicNotice; onClose: () => void; text: (typeof TEXT)["en"]; locale: string }> = ({
  notice,
  onClose,
  text,
  locale,
}) => {
  const [open, setOpen] = useState(false);
  const long = notice.message.length > 180 || notice.message.split("\n").length > 3;
  const date = notice.createdAt ? new Date(notice.createdAt) : null;
  return (
    <li className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <NoticeImage src={notice.imgUrl} />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-foreground break-words">{notice.title}</p>
          <button
            type="button"
            onClick={onClose}
            className="p-1 -m-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
            aria-label={text.close}
            title={text.close}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className={`mt-0.5 text-xs text-muted-foreground whitespace-pre-line break-words ${open ? "" : "line-clamp-3"}`}>
          {notice.message}
        </p>
        <div className="mt-1 flex items-center gap-3 text-[11px]">
          {date && !isNaN(date.getTime()) && (
            <span className="text-muted-foreground/80">
              {date.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" })}
            </span>
          )}
          {long && (
            <button type="button" onClick={() => setOpen((o) => !o)} className="font-semibold text-primary hover:underline">
              {open ? text.less : text.more}
            </button>
          )}
        </div>
      </div>
    </li>
  );
};

/**
 * Public notifications from the admin, at the top of the dashboard. Shows the ones that are not
 * expired and are meant for everyone or for this portal's account type. Hidden when there are none.
 */
export const PublicNotices: React.FC<{ audience: Audience }> = ({ audience }) => {
  const { lang } = useLanguage();
  const text = TEXT[lang] ?? TEXT.en;
  const [closed, setClosed] = useState<number[]>(readClosed);
  const [showAll, setShowAll] = useState(false);

  const { data = [] } = useQuery({
    queryKey: ["public-notification", "list"],
    queryFn: async () => {
      const res = await apiClient<any, any>(
        {
          method: "POST",
          url: "public/notification/list",
          data: { pageNumber: 0, pageSize: 20, sortBy: "id", sortDirection: "DESC" },
        },
        true
      );
      return listOf(res.data);
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const notices = useMemo(
    () =>
      data
        .filter((n) => n && n.id != null && (n.title || n.message))
        .filter((n) => !n.expired && (!n.account || n.account === audience))
        .filter((n) => !closed.includes(Number(n.id))),
    [data, audience, closed]
  );

  if (notices.length === 0) return null;

  const close = (id: number) => {
    const next = [...closed, Number(id)];
    setClosed(next);
    writeClosed(next);
  };
  const shown = showAll ? notices : notices.slice(0, VISIBLE);

  return (
    <section className="rounded-xl border border-primary/25 bg-card shadow-sm p-4 sm:p-5" aria-label={text.heading}>
      <h2 className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
        <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
          <Megaphone className="w-4 h-4" />
        </span>
        {text.heading}
      </h2>
      <ul className="divide-y divide-border/70">
        {shown.map((n) => (
          <NoticeItem
            key={n.id}
            notice={{ ...n, title: n.title || "", message: n.message || "" }}
            onClose={() => close(n.id)}
            text={text}
            locale={lang === "am" ? "am-ET" : lang === "zh" ? "zh-CN" : "en-US"}
          />
        ))}
      </ul>
      {notices.length > VISIBLE && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-3 text-xs font-semibold text-primary hover:underline"
        >
          {showAll ? text.less : text.showMore(notices.length - VISIBLE)}
        </button>
      )}
    </section>
  );
};
