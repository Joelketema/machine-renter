/** Portal-specific settings for the material pages. */
export const MATERIAL_PORTAL = {
  paths: {
    requests: "/material-requests",
    quoteRequests: "/quotation-requests",
    contracts: "/material-contracts",
    quotes: "/material-quotations",
  },
  // Edit price / delete on quotations (the supplier portal's job).
  canManageQuotes: false,
  // Which approval flag on a material contract belongs to this portal.
  contractRole: "buyer" as "buyer" | "supplier",
};
