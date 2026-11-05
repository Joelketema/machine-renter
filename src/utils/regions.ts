export enum EthiopianRegionEnum {
  ADDIS_ABABA = "Addis_Ababa",
  AFAR = "Afar",
  AMHARA = "Amhara",
  BENISHANGUL_GUMUZ = "Benishangul_Gumuz",
  CENTRAL_REGION = "Central_Region",
  DIRE_DAWA = "Dire_Dawa",
  GAMBELLA = "Gambella",
  HARAR = "Harar",
  OROMIA = "Oromia",
  TIGRAY = "Tigray",
  SOUTH_WEST = "South_West",
  SOUTH_REGION = "South_Region",
  SIDAMA = "Sidama",
  SOMALI = "Somali",
  ETHIOPIA = "Ethiopia",
}

export const ETHIOPIAN_REGIONS: { value: string; label: string }[] = [
  { value: "Addis_Ababa", label: "Addis Ababa" },
  { value: "Afar", label: "Afar" },
  { value: "Amhara", label: "Amhara" },
  { value: "Benishangul_Gumuz", label: "Benishangul Gumuz" },
  { value: "Central_Region", label: "Central Ethiopia" },
  { value: "Dire_Dawa", label: "Dire Dawa" },
  { value: "Gambella", label: "Gambella" },
  { value: "Harar", label: "Harar" },
  { value: "Oromia", label: "Oromia" },
  { value: "Sidama", label: "Sidama" },
  { value: "Somali", label: "Somali" },
  { value: "South_Region", label: "South Ethiopia" },
  { value: "South_West", label: "South West Ethiopia" },
  { value: "Tigray", label: "Tigray" },
  { value: "Ethiopia", label: "Ethiopia (Federal)" },
];

export function getRegionLabel(regionKey?: string | null): string {
  if (!regionKey) return "—";
  const match = ETHIOPIAN_REGIONS.find(
    (r) => r.value.toLowerCase() === regionKey.toLowerCase()
  );
  return match ? match.label : regionKey.replace(/_/g, " ");
}
