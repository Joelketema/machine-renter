import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, MapPin, Loader2, X, ChevronDown } from "lucide-react";
import { useLocations } from "@/services/api/queries/useLocationQueries";
import { useLanguage } from "@/context/LanguageContext";
import { GeoLocation } from "@/types/location";
import { locationLabel, locationSub } from "@/utils/location";

interface LocationPickerProps {
  value: GeoLocation | null;
  onChange: (location: GeoLocation | null) => void;
}

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary";

/** Closed by default; clicking opens a searchable list of saved locations (public/location/list). */
export const LocationPicker: React.FC<LocationPickerProps> = ({ value, onChange }) => {
  const { t, lang } = useLanguage();
  const l10n = t.locationPicker;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  // The list is only fetched once it is opened.
  const { data: locations = [], isLoading, isError, refetch } = useLocations(open);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations
      .filter((l) => l.enabled !== false)
      .filter((l) => !q || [l.name, l.formattedAddress, l.am, l.om, l.ti].some((v) => (v || "").toLowerCase().includes(q)))
      .sort((a, b) => locationLabel(a, lang).localeCompare(locationLabel(b, lang)));
  }, [locations, search, lang]);

  const pick = (l: GeoLocation) => {
    onChange(l);
    setOpen(false);
    setSearch("");
  };

  const sub = value ? locationSub(value, lang) : "";

  return (
    <div ref={rootRef} className="space-y-2 text-xs w-full">
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-xl border bg-muted/40 ${
          open ? "border-primary ring-1 ring-primary" : value ? "border-primary/40" : "border-border"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex-1 min-w-0 flex items-center gap-2 text-left"
          aria-expanded={open}
        >
          <MapPin className={`w-3.5 h-3.5 shrink-0 ${value ? "text-primary" : "text-muted-foreground"}`} />
          <span className="min-w-0 flex-1">
            {value ? (
              <>
                <span className="block font-semibold text-foreground truncate">{locationLabel(value, lang)}</span>
                {sub && <span className="block text-[11px] text-muted-foreground truncate">{sub}</span>}
              </>
            ) : (
              <span className="block text-muted-foreground">{l10n.placeholder}</span>
            )}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="p-1 rounded-lg text-muted-foreground hover:bg-muted shrink-0"
            aria-label={l10n.clear}
            title={l10n.clear}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="space-y-2 p-2 rounded-xl border border-border bg-card shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={l10n.search}
              className={`${inputClass} pl-8`}
            />
          </div>
          <div className="max-h-44 overflow-y-auto rounded-lg divide-y divide-border/60">
            {isLoading ? (
              <p className="p-3 text-muted-foreground flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> {l10n.loading}
              </p>
            ) : isError ? (
              <p className="p-3 text-muted-foreground">
                {l10n.loadFailed}{" "}
                <button type="button" onClick={() => refetch()} className="font-bold text-primary hover:underline">
                  {l10n.retry}
                </button>
              </p>
            ) : visible.length === 0 ? (
              <p className="p-3 text-muted-foreground">{locations.length ? l10n.noMatch : l10n.none}</p>
            ) : (
              visible.map((l) => {
                const s = locationSub(l, lang);
                const selected = value?.id === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => pick(l)}
                    className={`w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-muted/40 ${selected ? "bg-primary/5" : ""}`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground truncate">{locationLabel(l, lang)}</span>
                      {s && <span className="block text-[11px] text-muted-foreground truncate">{s}</span>}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
