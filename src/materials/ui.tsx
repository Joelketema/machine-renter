import React from "react";
import { NavLink } from "react-router-dom";
import { FileSignature, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { formatTypeName } from "@/utils/formatters";
import { getRegionLabel } from "@/utils/regions";
import { MLocation, MRequest, useActiveMaterialContracts, usePendingQuoteRequests } from "./api";
import { MATERIAL_PORTAL } from "./config";
import { fill, useMT } from "./text";
import { categoryLabel, materialName } from "@/i18n/materialNames";

/** A material (sub-category) name in the current language; unknown names stay in English. */
export const MaterialName: React.FC<{ name?: string | null; fallback?: string }> = ({ name, fallback = "" }) => {
  const { lang } = useLanguage();
  return <>{materialName(name, lang) || fallback}</>;
};

/** Translators for material and category names in the current language. */
export const useMaterialNames = () => {
  const { lang } = useLanguage();
  return {
    mat: (name?: string | null) => materialName(name, lang),
    cat: (code?: string | null) => categoryLabel(code, lang),
  };
};

export const enumText = (v?: string | null) => (v ? formatTypeName(v) : "");

export const money = (v?: number | null) =>
  v === null || v === undefined || !Number.isFinite(Number(v))
    ? "—"
    : `${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })} ETB`;

export const dateTime = (v?: string | null) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

export const qtyText = (r?: MRequest | null) =>
  r?.quantity != null ? `${Number(r.quantity).toLocaleString(undefined, { maximumFractionDigits: 3 })} ${enumText(r.unit)}` : "";

export const useLocationText = () => {
  const { lang } = useLanguage();
  return (l?: MLocation | null) => (l ? (lang === "am" && l.am) || l.name || l.formattedAddress || "" : "");
};

export const usePlaceText = () => {
  const loc = useLocationText();
  return (r?: MRequest | null) =>
    r ? [loc(r.location), r.locationSpecialName, r.region ? getRegionLabel(r.region) : ""].filter(Boolean).join(" · ") : "";
};

export const serverMessage = (err: any, fallback: string) => {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim() && data.length < 300) return data;
  return data?.message || fallback;
};

export const fieldClass =
  "w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary";
export const btn = "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border disabled:opacity-50";
export const btnPrimary = `${btn} border-transparent bg-primary text-white hover:bg-primary/90`;
export const btnSecondary = `${btn} border-border bg-card text-foreground hover:bg-muted`;
export const btnDanger = `${btn} border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10`;

const TONES: Record<string, string> = {
  good: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  wait: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  bad: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30",
  info: "bg-primary/10 text-primary border-primary/20",
  muted: "bg-muted text-muted-foreground border-border",
};

const toneFor = (status: string) => {
  const s = status.toUpperCase();
  if (["APPROVED", "CONTRACTED", "COMPLETED", "SUPPLIED", "BUYER_APPROVED_QUOTATION", "SUPPLIER_APPROVED_QUOTATION"].includes(s)) return "good";
  if (["CANCELLED", "SUSPENDED", "REJECTED"].includes(s)) return "bad";
  if (s.startsWith("PENDING") || s === "QUOTATION_PENDING") return "wait";
  return "info";
};

export const Pill: React.FC<{ text: string; tone?: keyof typeof TONES; status?: string }> = ({ text, tone, status }) => (
  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${TONES[tone || toneFor(status || "")]}`}>
    {text}
  </span>
);

/** A material request's status, translated. */
export const RequestStatusPill: React.FC<{ status?: string }> = ({ status }) => {
  const m = useMT();
  return status ? <Pill text={m.requestStatus[status] || enumText(status)} status={status} /> : null;
};

export const ContractStatusPill: React.FC<{ status?: string }> = ({ status }) => {
  const m = useMT();
  return status ? <Pill text={m.contractStatus[status] || enumText(status)} status={status} /> : null;
};

export const Info: React.FC<{ label: string; children?: React.ReactNode }> = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-[11px] text-muted-foreground">{label}</p>
    <div className="text-xs font-semibold text-foreground break-words">{children || "—"}</div>
  </div>
);

export const Section: React.FC<{ title: string; icon?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }> = ({
  title,
  icon,
  actions,
  children,
}) => (
  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4 shadow-sm">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-bold text-foreground inline-flex items-center gap-2">
        {icon} {title}
      </h2>
      {actions}
    </div>
    {children}
  </div>
);

/** Loading / error / not-found states for a detail page. */
export const DetailState: React.FC<{ isLoading: boolean; isError: boolean; onRetry: () => void }> = ({ isLoading, isError, onRetry }) => {
  const m = useMT();
  return isLoading ? (
    <div className="flex justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  ) : (
    <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm">
      <p className="font-semibold text-foreground">{isError ? m.common.loadError : m.common.notFound}</p>
      {isError && (
        <button onClick={onRetry} className="mt-2 text-xs font-bold text-primary hover:underline">
          {m.common.retry}
        </button>
      )}
    </div>
  );
};

/** Previous / Next for a server-paged list. */
export const Pager: React.FC<{ page: number; pageSize: number; total?: number; hasMore?: boolean; busy?: boolean; setPage: (p: number) => void }> = ({
  page,
  pageSize,
  total,
  hasMore,
  busy,
  setPage,
}) => {
  const m = useMT();
  if (page <= 1 && !hasMore) return null;
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-border text-xs">
      <span className="text-muted-foreground">
        {total !== undefined ? fill(m.common.pageOf, { n: page, total: Math.max(1, Math.ceil(total / pageSize)) }) : fill(m.common.page, { n: page })}
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1 || busy}
          className="px-3 py-1.5 rounded-lg border border-border font-semibold hover:bg-muted disabled:opacity-40"
        >
          {m.common.previous}
        </button>
        <button
          onClick={() => setPage(page + 1)}
          disabled={!hasMore || busy}
          className="px-3 py-1.5 rounded-lg border border-border font-semibold hover:bg-muted disabled:opacity-40"
        >
          {m.common.next}
        </button>
      </div>
    </div>
  );
};

/** Centered modal shell. Mount only while open. */
export const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; footer: React.ReactNode; wide?: boolean }> = ({
  title,
  onClose,
  children,
  footer,
  wide,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full ${wide ? "max-w-lg" : "max-w-sm"} bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto`}
    >
      <h3 className="text-sm font-bold text-foreground">{title}</h3>
      {children}
      <div className="flex justify-end gap-2 pt-3 border-t border-border">{footer}</div>
    </div>
  </div>
);

/** Count badge for a nav item. "alert" pulses so a waiting item stands out. */
export type BadgeTone = "alert" | "good" | "info";

const BADGE_COLORS: Record<BadgeTone, string> = {
  alert: "bg-rose-600",
  good: "bg-emerald-600",
  info: "bg-slate-500 dark:bg-slate-600",
};

/**
 * Count badge for a nav item or tab. "alert" pulses so a waiting item stands out; "info" is a plain total.
 * `dot` is a small dot on a collapsed icon; `corner` is a small number on the corner of an icon.
 */
export const CountBadge: React.FC<{ n?: number; tone?: BadgeTone; dot?: boolean; corner?: boolean }> = ({
  n = 0,
  tone = "alert",
  dot,
  corner,
}) => {
  if (!n || n <= 0) return null;
  const color = BADGE_COLORS[tone];
  const text = n > 99 ? "99+" : n;
  if (dot)
    return (
      <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
        {tone === "alert" && <span className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-75 animate-ping`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${color} ring-2 ring-card`} />
      </span>
    );
  if (corner)
    return (
      <span
        className={`absolute -top-1.5 -right-2.5 min-w-[1rem] h-4 px-1 rounded-full ${color} text-white text-[9px] font-extrabold leading-none inline-flex items-center justify-center ring-2 ring-card`}
      >
        {text}
      </span>
    );
  return (
    <span className="relative ml-auto inline-flex">
      {tone === "alert" && <span className={`absolute inset-0 rounded-full ${color} opacity-60 animate-ping`} />}
      <span className={`relative min-w-[1.25rem] h-5 px-1.5 rounded-full ${color} text-white text-[10px] font-extrabold inline-flex items-center justify-center`}>
        {text}
      </span>
    </span>
  );
};

/** "N active contracts" chip from GET material/contract/count/active. */
export const ActiveContractsChip: React.FC = () => {
  const m = useMT();
  const { data: active = 0 } = useActiveMaterialContracts();
  if (active <= 0) return null;
  return (
    <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
      <FileSignature className="w-3.5 h-3.5" />
      {active === 1 ? m.alerts.activeChipOne : fill(m.alerts.activeChip, { n: active })}
    </span>
  );
};

/** Tabs between the three material lists; the quotation-request tab shows how many wait for a quote. */
export const MaterialTabs: React.FC = () => {
  const m = useMT();
  const { data: pending = 0 } = usePendingQuoteRequests();
  const tabs = [
    { to: MATERIAL_PORTAL.paths.requests, label: m.nav.requests, badge: 0 },
    { to: MATERIAL_PORTAL.paths.quoteRequests, label: m.nav.quoteRequests, badge: pending },
    { to: MATERIAL_PORTAL.paths.quotes, label: m.nav.quotes, badge: 0 },
    { to: MATERIAL_PORTAL.paths.contracts, label: m.nav.contracts, badge: 0 },
  ];
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              isActive ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:bg-muted"
            }`
          }
        >
          {tab.label}
          <CountBadge n={tab.badge} />
        </NavLink>
      ))}
      <span className="flex-1" />
      <ActiveContractsChip />
    </div>
  );
};
