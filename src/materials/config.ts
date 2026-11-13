/** Portal-specific settings for the material pages. */
export const MATERIAL_PORTAL = {
  paths: {
    requests: "/material-requests",
    quoteRequests: "/quotation-requests",
    quotes: "/material-quotations",
  },
  // Edit price / delete on quotations (the supplier portal's job).
  canManageQuotes: false,
};
