import { PRE_AUTH_TOKEN_KEY, TEMP_EMAIL_KEY } from "@/const";

export type PortalType = "OWNER" | "RENTER" | "SUPPLIER";

/** The account type this portal serves. */
export const CURRENT_PORTAL: PortalType = "RENTER";

const DEFAULT_URLS: Record<PortalType, string> = import.meta.env.PROD
  ? {
      OWNER: "https://machines.fetann.com",
      RENTER: "https://renter.fetann.com",
      SUPPLIER: "https://supplier.fetann.com",
    }
  : {
      OWNER: "http://localhost:5174",
      RENTER: "http://localhost:5175",
      SUPPLIER: "http://localhost:5176",
    };

export const PORTAL_URLS: Record<PortalType, string> = {
  OWNER: import.meta.env.VITE_OWNER_APP_URL || DEFAULT_URLS.OWNER,
  RENTER: import.meta.env.VITE_RENTER_APP_URL || DEFAULT_URLS.RENTER,
  SUPPLIER: import.meta.env.VITE_SUPPLIER_APP_URL || DEFAULT_URLS.SUPPLIER,
};

export interface LoginSession {
  jwtToken: string;
  username?: string;
  accountType?: PortalType;
}

const toPortal = (value: unknown): PortalType | undefined => {
  const v = String(value || "").toUpperCase();
  if (v.includes("SUPPLIER")) return "SUPPLIER";
  if (v.includes("RENTER")) return "RENTER";
  if (v.includes("OWNER")) return "OWNER";
  return undefined;
};

/**
 * Reads the LoginResponse (HTTP 218) sent after a successful OTP or mobile confirmation:
 * { accountType, username, jwtToken }. Returns null when the body carries no token.
 */
export const readLoginSession = (resData: any): LoginSession | null => {
  if (!resData || typeof resData !== "object") return null;
  const body = resData.body && typeof resData.body === "object" ? resData.body : resData;
  const jwtToken = body.jwtToken || body.token || body.jwt || body.authorizedJwtToken || "";
  if (!jwtToken) return null;
  return {
    jwtToken,
    username: body.username || undefined,
    accountType: toPortal(body.accountType),
  };
};

/** True when the account belongs to another portal (unknown types stay here). */
export const belongsElsewhere = (session: LoginSession | null): session is LoginSession & { accountType: PortalType } =>
  !!session?.accountType && session.accountType !== CURRENT_PORTAL;

/** Sends the signed-in account to its own portal, carrying the token in the URL fragment. */
export const redirectToPortal = (session: LoginSession & { accountType: PortalType }, fallbackUsername = "") => {
  sessionStorage.removeItem(PRE_AUTH_TOKEN_KEY);
  sessionStorage.removeItem(TEMP_EMAIL_KEY);
  const params = new URLSearchParams({
    token: session.jwtToken,
    username: session.username || fallbackUsername,
  });
  // The fragment is never sent to the server and the target page wipes it straight away.
  window.location.replace(`${PORTAL_URLS[session.accountType]}/auth/handoff#${params.toString()}`);
};
