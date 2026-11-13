import React, { useState } from "react";
import { ChevronDown, Loader2, MapPin, Truck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useQuotationDetail } from "@/services/api/queries/useRentRequestQueries";
import { Quotation } from "@/types/rentRequest";
import { formatLocationValue } from "@/utils/location";
import { formatTypeName } from "@/utils/formatters";

const num = (v?: number | null, unit = "") =>
  v === undefined || v === null || !Number.isFinite(Number(v)) || Number(v) === 0
    ? null
    : `${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })}${unit}`;

const isImage = (url: string) => /^data:image\//i.test(url) || /^(https?:)?\/\/.+\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(url);

/**
 * The machine an owner offered on a quote. Shows the machine from the quote when the list
 * includes it; otherwise the quote's detail is fetched when the renter opens it.
 */
export const QuoteMachine: React.FC<{ quote: Quotation }> = ({ quote }) => {
  const { t, lang } = useLanguage();
  const d = t.requests.detail;
  const [open, setOpen] = useState(false);
  const detail = useQuotationDetail(quote.id, open && !quote.machine);
  const m = quote.machine || detail.data?.machine || null;
  const model = m?.machineModel;
  const sub = model?.subClassificationDto;

  const size = [model?.lengthInMeter, model?.widthInMeter, model?.heightInMeter].every((v) => v)
    ? `${num(model?.lengthInMeter)} × ${num(model?.widthInMeter)} × ${num(model?.heightInMeter)} m`
    : null;
  const specs: [string, string | null][] = m
    ? [
        [d.machineYear, m.yearManufactured ? String(m.yearManufactured) : null],
        [d.machinePlate, m.license || null],
        [d.machineModelNumber, m.modelNumber || null],
        [d.machineFuel, model?.fuelType ? formatTypeName(model.fuelType) : null],
        [d.machinePower, num(model?.horsePower, " hp")],
        [d.machineWeight, num(model?.weight, " t")],
        [d.machineCapacity, num(model?.volumeCapacityInCubicMeter, " m³") || num(model?.volumeInMetricTone, " t")],
        [d.machineSize, size],
      ]
    : [];
  const shown = specs.filter(([, v]) => v);
  const place = m ? formatLocationValue(m.activeLocation, lang) || m.location || "" : "";
  const photos = (m?.attachments || []).filter((a) => typeof a === "string" && isImage(a));

  return (
    <div className="mt-2 rounded-lg bg-muted/40 border border-border/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center gap-2 px-3 py-2 text-[11px] text-left"
      >
        <Truck className="w-3.5 h-3.5 text-primary shrink-0" />
        <span className="min-w-0 flex-1 truncate">
          <span className="font-semibold text-foreground">{d.machineOffered}: </span>
          <span className="text-muted-foreground">
            {m ? [model?.name || m.name, sub?.name].filter(Boolean).join(" • ") || `#${m.id}` : open ? "" : d.showMachine}
          </span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-2">
          {!m ? (
            detail.isLoading ? (
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> {d.loadingMachine}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">{d.noMachineInfo}</p>
            )
          ) : (
            <>
              {shown.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {shown.map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-[11px] font-semibold text-foreground break-words">{value}</p>
                    </div>
                  ))}
                </div>
              )}
              {place && (
                <p className="flex items-start gap-1 text-[11px] text-foreground">
                  <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                  <span>
                    <span className="text-muted-foreground">{d.machineLocation}: </span>
                    {place}
                  </span>
                </p>
              )}
              {m.description && <p className="text-[11px] text-muted-foreground whitespace-pre-wrap">{m.description}</p>}
              {photos.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground mb-1">{d.machinePhotos}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {photos.map((src, i) => (
                      <a key={i} href={src} target="_blank" rel="noreferrer">
                        <img src={src} alt="" className="w-16 h-16 object-cover rounded-md border border-border" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
