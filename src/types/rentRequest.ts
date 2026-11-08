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
