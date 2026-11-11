// public/location/list (LocationEntity). Saved locations are labelled by formattedAddress; am/om/ti are translations.
export interface GeoLocation {
  id: number;
  name?: string | null;
  formattedAddress?: string | null;
  country_long_name?: string | null;
  lat?: number | null;
  lng?: number | null;
  placeId?: string | null;
  enabled?: boolean | null;
  am?: string | null;
  om?: string | null;
  ti?: string | null;
}
