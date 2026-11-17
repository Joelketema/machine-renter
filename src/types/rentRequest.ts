import { GeoLocation } from "./location";
// Shapes from the API's RentalRequestCreateModel (POST rent/request/create, and
// the optional `request` of POST public/accounts/renter/register).

export const BILLING_UNITS = [
  "PER_HOUR",
  "PER_DAY",
  "PER_WEEK",
  "PER_MONTH",
  "PER_2_MONTH",
  "PER_3_MONTH",
  "PER_6_MONTH",
  "PER_ANNUM",
  "NO_PREFERENCE",
] as const;

export const SHIFT_TYPES = ["SINGLE_SHIFT", "DOUBLE_SHIFT", "TRIPLE_SHIFT", "CONTINUOUS_24_HOUR"] as const;

export const PAYMENT_TERMS = [
  "CASH_IN_ADVANCE",
  "FULL_ADVANCE",
  "PARTIAL_ADVANCE",
  "NET_15",
  "NET_30",
  "NET_45",
  "NET_60",
  "MONTHLY_INVOICE",
  "MILESTONE_BASED",
] as const;

// RentalRequestEntityPropertiesEnum: properties accepted by POST rent/request/item/update
export const RENT_REQUEST_ITEM_PROPERTIES = [
  "subClassification",
  "machineModel",
  "quantity",
  "durationType",
  "durationValue",
  "durationUnit",
  "startDate",
  "endDate",
  "flexibleEndDate",
  "billingUnit",
  "shiftType",
  "workingHoursPerDay",
  "estimatedUsageHours",
  "expectedTripsPerDay",
  "expectedStartDate",
  "expectedEndDate",
  "remarks",
] as const;
export type RentRequestItemProperty = (typeof RENT_REQUEST_ITEM_PROPERTIES)[number];

export const DURATION_TYPES = ["FIXED", "OPEN_ENDED", "FRAME_AGREEMENT", "LONG_TERM_LEASE"] as const;
export const DURATION_UNITS = ["HOUR", "DAY", "WEEK", "MONTH", "YEAR"] as const;

export type BillingUnit = (typeof BILLING_UNITS)[number];
export type ShiftType = (typeof SHIFT_TYPES)[number];
export type PaymentTerm = (typeof PAYMENT_TERMS)[number];

export interface RentalRequestItemPayload {
  subClassificationId: number;
  // null = any model of that machine type
  machineModelId: number | null;
  quantity: number;
  rentalDuration: {
    durationType: "FIXED" | "OPEN_ENDED" | "FRAME_AGREEMENT" | "LONG_TERM_LEASE";
    value?: number;
    unit?: "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR";
    startDate?: string;
    endDate?: string;
    flexibleEndDate?: boolean;
  };
  billingUnit: string;
  operatingCondition: {
    shiftType: string;
    workingHoursPerDay?: number;
  };
  expectedStartDate: string;
  expectedEndDate?: string;
  remarks?: string;
  uuid: string;
}

export interface RentalRequestCreatePayload {
  projectId?: number;
  projectName?: string;
  projectDescription?: string;
  projectCountry?: string;
  projectRegion?: string;
  projectWoreda?: string;
  projectCity?: string;
  purpose?: string;
  specialInstructions?: string;
  items: RentalRequestItemPayload[];
  paymentTerm?: string;
  requiresOperator?: boolean;
  operatorFoodProvided?: boolean;
  operatorResidentProvided?: boolean;
  fuelProvided?: boolean;
  transportationRequired?: boolean;
  paymentOption?: "by_renter" | "by_agent";
  pricingScheme?: "FIXED" | "CUSTOMER" | "NEGOTIABLE";
  uuid?: string;
}

// ---------- Responses (RentalRequestDto and friends) ----------

export const RENT_REQUEST_STATUSES = [
  "DRAFT",
  "QUOTATION_PENDING",
  "QUOTED",
  "AWAITING_APPROVAL",
  "CONFIRMED",
  "CONTRACT_APPROVED",
  "SCHEDULED",
  "READY_FOR_DISPATCH",
  "DISPATCHED",
  "ON_SITE",
  "EXTENSION_REQUESTED",
  "EXTENDED",
  "RETURN_SCHEDULED",
  "RETURNED",
  "INSPECTION_PENDING",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
] as const;
export type RentRequestStatus = (typeof RENT_REQUEST_STATUSES)[number];

export interface Project {
  id: number;
  name: string;
  description?: string | null;
  country?: string | null;
  region?: string | null;
  woreda?: string | null;
  city?: string | null;
  completed?: boolean | null;
  startedDate?: string | null;
  terminatedDate?: string | null;
  location?: GeoLocation | null;
}

// POST project/create (ProjectCreateModel)
export interface CreateProjectPayload {
  name: string;
  description?: string;
  country: string;
  region: string;
  woreda?: string;
  city?: string;
  renterId?: number;
  startedDate?: string;
  locationId?: number;
}

export interface RentRequestItem {
  id: number;
  uuid?: string;
  subClassification?: {
    id: number;
    name: string;
    classification?: { id: number; name: string; isoName?: string | null } | null;
  } | null;
  // null = any model of that type
  machineModel?: { id: number; name: string; description?: string | null } | null;
  quantity: number;
  durationType?: string | null;
  durationValue?: number | null;
  durationUnit?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  flexibleEndDate?: boolean | null;
  billingUnit?: string | null;
  shiftType?: string | null;
  workingHoursPerDay?: number | null;
  estimatedUsageHours?: number | null;
  expectedTripsPerDay?: number | null;
  expectedStartDate?: string | null;
  expectedEndDate?: string | null;
  remarks?: string | null;
  contracted?: boolean | null;
}

export interface RentRequestStatusEntry {
  id: number;
  status: string;
  remark?: string | null;
  createDateTime?: string | null;
}

export interface RentRequest {
  id: number;
  uuid?: string;
  project?: Project | null;
  purpose?: string | null;
  specialInstructions?: string | null;
  paymentTerm?: string | null;
  lastStatus?: string | null;
  requiresOperator?: boolean | null;
  operatorFoodProvided?: boolean | null;
  operatorResidentProvided?: boolean | null;
  fuelProvided?: boolean | null;
  transportationRequired?: boolean | null;
  paymentOption?: string | null;
  items?: RentRequestItem[] | null;
  statuses?: RentRequestStatusEntry[] | null;
}

// ---------- Quotations and contracts ----------

export const QUOTATION_STATUSES = ["PENDING_SELECTION", "SELECTED", "CONTRACTED", "CANCELLED", "REJECTED"] as const;

export const CONTRACT_STATUSES = [
  "CREATED",
  "PENDING_RENTER_APPROVAL",
  "PENDING_OWNER_APPROVAL",
  "INITIAL_DEPOSIT_PENDING",
  "APPROVED",
  "IN_OPERATION",
  "COMPLETED",
  "PAID",
  "SUSPENDED",
  "CANCELLED",
] as const;

export interface Quotation {
  id: number;
  quotationPrice?: number | null;
  totalQuotationPrice?: number | null;
  remarks?: string | null;
  status?: string | null;
  selected?: boolean | null;
  locked?: boolean | null;
  requestItem?: RentRequestItem | null;
  // The owner's machine offered in this quote.
  machine?: QuotedMachine | null;
}

/** MachineDto as it comes on a quotation (only the fields shown to the renter). */
export interface QuotedMachine {
  id: number;
  name?: string | null;
  description?: string | null;
  license?: string | null;
  yearManufactured?: number | null;
  modelNumber?: string | null;
  currentStatus?: string | null;
  location?: string | null;
  activeLocation?: unknown;
  attachments?: string[] | null;
  machineModel?: import("./classification").MachineModel | null;
}

export interface AppliedPriceRule {
  rule?: { id: number; name?: string | null; code?: string | null; operation?: string | null } | null;
  appliedAmount?: number | null;
  ruleNetAmount?: number | null;
}

export interface ContractPricing {
  originalAmount?: number | null;
  finalAmount?: number | null;
  appliedRule?: AppliedPriceRule[] | null;
}

export interface ContractItem {
  id: number;
  item?: RentRequestItem | null;
  quotation?: Quotation | null;
  statuses?: { id: number; status: string; remark?: string | null; dateCreated?: string | null }[] | null;
}

export interface ContractPaymentOrder {
  id: number;
  dueAmount?: number | null;
  paymentDate?: string | null;
  paymentType?: string | null;
  status?: string | null;
  remark?: string | null;
}

export interface Contract {
  id: number;
  request?: RentRequest | null;
  projectName?: string | null;
  contractDescription?: string | null;
  documentNumber?: string | null;
  signedDate?: string | null;
  currentStatus?: string | null;
  finalPriceSet?: boolean | null;
  totalQuotationPrice?: number | null;
  totalApprovedPrice?: number | null;
  totalPaidInvoice?: number | null;
  totalPendingInvoice?: number | null;
  pricing?: ContractPricing | null;
  items?: ContractItem[] | null;
  paymentOrders?: ContractPaymentOrder[] | null;
}

// Property names accepted by POST rent/request/update (from GET rent/request/list/properties).
export type RequestUpdateProperty =
  | "purpose"
  | "specialInstruction"
  | "paymentTerm"
  | "requireOperator"
  | "operatorFoodProvide"
  | "operatorResidentProvided"
  | "fuelProvided"
  | "transportationRequired";
