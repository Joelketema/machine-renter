export const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:401";
export const BASE_URL = import.meta.env.VITE_BASE_URL ?? "";

// Storage keys isolated for machine renter
export const TOKEN_KEY = "zmachineRenterToken";
export const USER_KEY = "zmachineRenter_user";
export const PRE_AUTH_TOKEN_KEY = "zmachineRenter_preAuthToken";
export const TEMP_EMAIL_KEY = "zmachineRenter_tempEmail";
export const THEME_KEY = "zmachine_renter_theme";
