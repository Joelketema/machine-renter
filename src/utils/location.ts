import { GeoLocation } from "@/types/location";

/** A LocationEntity when the API returned the object, otherwise null (ids, strings, empty). */
export const asLocation = (v: unknown): GeoLocation | null =>
  v && typeof v === "object" && "id" in (v as object) ? (v as GeoLocation) : null;

const english = (l: GeoLocation) => (l.name || l.formattedAddress || "").trim();

/** Display name, in Amharic when the UI is Amharic and a translation exists. */
export const locationLabel = (l?: GeoLocation | null, lang?: string) => {
  if (!l) return "";
  const am = lang === "am" ? (l.am || "").trim() : "";
  return am || english(l) || `#${l.id}`;
};

/** Second line: the other language's name, when it differs. */
export const locationSub = (l?: GeoLocation | null, lang?: string) => {
  if (!l) return "";
  const main = locationLabel(l, lang);
  const other = lang === "am" ? english(l) : (l.am || "").trim();
  return other && other !== main ? other : "";
};

/** activeLocation may be the LocationEntity or, from older data, a bare id. */
export const formatLocationValue = (v: unknown, lang?: string) => {
  const loc = asLocation(v);
  if (loc) return locationLabel(loc, lang);
  return v != null && v !== "" && v !== 0 && typeof v !== "object" ? `#${v}` : "";
};
