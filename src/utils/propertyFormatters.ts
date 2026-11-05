import { formatTypeName } from "./formatters";
import { ETHIOPIAN_REGIONS, getRegionLabel } from "./regions";

export interface PropertyMeta {
  label: string;
  hint?: string;
  options?: { value: string; label: string }[];
}

export const PROPERTY_CONFIG: Record<string, PropertyMeta> = {
  businessName: {
    label: "Business Name",
    hint: "Official legal or registered commercial name",
  },
  username: {
    label: "Username",
    hint: "Account sign-in identifier",
  },
  email: {
    label: "Email Address",
    hint: "Primary email for notifications and billing",
  },
  mobile: {
    label: "Phone Number",
    hint: "Contact mobile number",
  },
  tin: {
    label: "Tax ID (TIN)",
    hint: "Federal tax identification number",
  },
  businessSector: {
    label: "Industry Sector",
    hint: "Registered industry classification",
    options: [
      { value: "Construction", label: "Construction" },
      { value: "Mining_and_Quarry", label: "Mining & Quarry" },
      { value: "Manufacturing", label: "Manufacturing" },
      { value: "Agriculture", label: "Agriculture" },
      { value: "Logistics_and_Transport", label: "Logistics & Transport" },
      { value: "Real_Estate", label: "Real Estate" },
      { value: "Technology", label: "Technology" },
      { value: "Energy", label: "Energy" },
      { value: "Hotel_and_Hospitality", label: "Hotel & Hospitality" },
      { value: "Import_and_Export", label: "Import & Export" },
      { value: "Wholesale", label: "Wholesale" },
      { value: "Retail", label: "Retail" },
      { value: "Other", label: "Other" },
    ],
  },
  businessType: {
    label: "Business Type",
    hint: "Commercial entity type",
    options: [
      { value: "Sole", label: "Sole Proprietorship" },
      { value: "PLC", label: "Private Limited Company (PLC)" },
      { value: "SC", label: "Share Company (SC)" },
      { value: "Partnership", label: "Partnership" },
    ],
  },
  organizationType: {
    label: "Organization Type",
    hint: "Organizational structure",
    options: [
      { value: "Business", label: "Business / Enterprise" },
      { value: "Government", label: "Government / Public Enterprise" },
      { value: "NGO", label: "Non-Governmental Organization (NGO)" },
      { value: "Other", label: "Other" },
    ],
  },
  address: {
    label: "Street Address",
    hint: "Office or physical headquarters location",
  },
  city: {
    label: "City",
    hint: "City or municipality",
  },
  woreda: {
    label: "Woreda / District",
    hint: "Local district or woreda",
  },
  region: {
    label: "Region / State",
    hint: "Federal regional state or charter city",
    options: ETHIOPIAN_REGIONS,
  },
  country: {
    label: "Country",
    hint: "Country of registration",
  },
  registrationStatus: {
    label: "Status",
    hint: "Account verification state",
    options: [
      { value: "APPROVED", label: "Verified" },
      { value: "PENDING", label: "Pending" },
    ],
  },
  account: {
    label: "Account Code",
    hint: "Financial reference or ledger number",
  },
  createdAccountId: {
    label: "Created By (ID)",
    hint: "ID of admin who created this record",
  },
  deleted: {
    label: "Account State",
    hint: "Whether account is active or deactivated",
    options: [
      { value: "false", label: "Active" },
      { value: "true", label: "Archived" },
    ],
  },
  license: {
    label: "License Plate",
    hint: "Machine license plate or official registration mark",
  },
  currentStatus: {
    label: "Availability Status",
    hint: "Current machine deployment status",
    options: [
      { value: "AVAILABLE", label: "Available" },
      { value: "RENTED", label: "Rented" },
      { value: "MAINTENANCE", label: "Maintenance" },
      { value: "UNAVAILABLE", label: "Unavailable" },
    ],
  },
  yearManufactured: {
    label: "Year Manufactured",
    hint: "Calendar year of production",
  },
  activeLocation: {
    label: "Active Location",
    hint: "Current staging depot or work site",
  },
  model: {
    label: "Machine Model",
    hint: "Model designation",
  },
  manufacturer: {
    label: "Manufacturer",
    hint: "Brand or manufacturing company",
  },
  type: {
    label: "Machine Type",
    hint: "Heavy equipment classification",
  },
  owner: {
    label: "Equipment Owner",
    hint: "Registered machine owner",
  },
};

export function getFieldLabel(key: string): string {
  if (PROPERTY_CONFIG[key]?.label) return PROPERTY_CONFIG[key].label;
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export function getFieldHint(key: string): string | undefined {
  return PROPERTY_CONFIG[key]?.hint;
}

export function getFieldOptions(key: string) {
  return PROPERTY_CONFIG[key]?.options;
}

export function formatFieldValue(key: string, value: any): string {
  if (value == null || value === "") return "—";

  if (key === "registrationStatus") {
    return value === "APPROVED" ? "Verified" : "Pending";
  }

  if (key === "deleted") {
    return value === true || value === "true" ? "Archived" : "Active";
  }

  if (key === "region") {
    return getRegionLabel(String(value));
  }

  if (key === "owner" && typeof value === "object") {
    return value.businessName || value.username || "—";
  }

  if (key === "machineModel" && typeof value === "object") {
    return value.name || value.description || "—";
  }

  if (key === "currentStatus") {
    return formatTypeName(String(value));
  }

  if (key === "businessSector" || key === "businessType" || key === "organizationType") {
    return formatTypeName(String(value));
  }

  if (typeof value === "object") {
    return value.name || value.title || value.businessName || "—";
  }

  return String(value);
}
