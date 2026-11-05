/**
 * Formats enum or SCREAMING_SNAKE_CASE values into human-readable Title Case strings.
 * Example: 'ROLLERS_COMPACTORS' -> 'Rollers & Compactors'
 * Example: 'DUMP_TRUCKS' -> 'Dump Trucks'
 */
export function formatTypeName(type: string): string {
  if (!type) return "";

  const customMap: Record<string, string> = {
    ROLLERS_COMPACTORS: "Rollers & Compactors",
    ASPHALT_PAVERS: "Asphalt Pavers",
    DUMP_TRUCKS: "Dump Trucks",
    ROAD_RECLAIMERS: "Road Reclaimers",
    MILLING_MACHINES: "Milling Machines",
    PILE_DRIVERS: "Pile Drivers",
    DRILLING_RIGS: "Drilling Rigs",
    BORING_MACHINES: "Boring Machines",
    CONCRETE_MIXERS: "Concrete Mixers",
    CONCRETE_PUMPS: "Concrete Pumps",
    BATCHING_PLANTS: "Batching Plants",
    DEMOLITION_EXCAVATORS: "Demolition Excavators",
    EARTHMOVING: "Earthmoving",
    ROADWORK: "Roadwork",
    HAULING: "Hauling",
    LIFTING: "Lifting",
    EXCAVATORS: "Excavators",
    DOZERS: "Dozers",
    LOADERS: "Loaders",
    SCRAPERS: "Scrapers",
    GRADERS: "Graders",
    TRENCHERS: "Trenchers",
    CRANES: "Cranes",
    TELEHANDLERS: "Telehandlers",
    FORKLIFTS: "Forklifts",
    HOISTS: "Hoists",
    CRUSHERS: "Crushers",
    BREAKERS: "Breakers",
  };

  const key = type.toUpperCase().trim();
  if (customMap[key]) {
    return customMap[key];
  }

  return type
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
