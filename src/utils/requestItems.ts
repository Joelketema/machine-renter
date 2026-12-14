import { RegisterRequestItemFormData } from "@/schemas";
import { RentalRequestItemPayload, RentRequestItem, RentRequestStatusEntry } from "@/types/rentRequest";

export const newUuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });

export const todayISO = () => new Date().toISOString().slice(0, 10);

const HOURS_BY_SHIFT: Record<string, number> = {
  SINGLE_SHIFT: 8,
  DOUBLE_SHIFT: 16,
  TRIPLE_SHIFT: 24,
  CONTINUOUS_24_HOUR: 24,
};

const daysBetween = (start: string, end: string) =>
  Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86_400_000) + 1;

export const emptyItem = (subClassificationId = "", machineModelId = ""): RegisterRequestItemFormData => ({
  category: "",
  subClassificationId,
  machineModelId,
  quantity: "1",
  billingUnit: "PER_DAY",
  shiftType: "SINGLE_SHIFT",
  expectedStartDate: todayISO(),
  expectedEndDate: "",
  endDateUnknown: false,
  remarks: "",
});

export const toItemPayload = (i: RegisterRequestItemFormData): RentalRequestItemPayload => {
  const hasEnd = !i.endDateUnknown && Boolean(i.expectedEndDate);
  return {
    subClassificationId: Number(i.subClassificationId),
    machineModelId: i.machineModelId ? Number(i.machineModelId) : null,
    quantity: Number(i.quantity),
    billingUnit: i.billingUnit,
    rentalDuration: hasEnd
      ? {
          durationType: "FIXED",
          value: daysBetween(i.expectedStartDate, i.expectedEndDate),
          unit: "DAY",
          startDate: i.expectedStartDate,
          endDate: i.expectedEndDate,
          flexibleEndDate: false,
        }
      : { durationType: "OPEN_ENDED", startDate: i.expectedStartDate, flexibleEndDate: true },
    operatingCondition: {
      shiftType: i.shiftType,
      workingHoursPerDay: HOURS_BY_SHIFT[i.shiftType],
    },
    expectedStartDate: i.expectedStartDate,
    expectedEndDate: hasEnd ? i.expectedEndDate : undefined,
    remarks: i.remarks.trim() || undefined,
    uuid: newUuid(),
  };
};

export const SERVICE_FIELDS = [
  "requiresOperator",
  "operatorFoodProvided",
  "operatorResidentProvided",
  "fuelProvided",
  "transportationRequired",
] as const;

// "Angle Dozer | BULLDOZER TYPE" -> "Angle Dozer"
export const typeName = (name?: string | null) => (name || "").split("|")[0].trim();

// What was asked for: the machine type, plus the model when one was chosen.
export const itemLabel = (item: RentRequestItem, anyModel: string) => {
  const type = typeName(item.subClassification?.name) || "—";
  const model = item.machineModel ? item.machineModel.description || item.machineModel.name : anyModel;
  return { type, model };
};

// When a request was created: the earliest entry in its status history.
export const createdAt = (statuses?: RentRequestStatusEntry[] | null): string | null =>
  (statuses || [])
    .map((s) => s.createDateTime)
    .filter((t): t is string => Boolean(t))
    .sort()[0] || null;

export const formatDate = (value?: string | null, lang = "en") => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  const locale = lang === "am" ? "am-ET" : lang === "zh" ? "zh-CN" : "en-GB";
  return d.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
};

// Requests can be changed while owners haven't priced them yet, and cancelled until they're confirmed.
const EDITABLE = new Set(["DRAFT", "QUOTATION_PENDING"]);
const CANCELLABLE = new Set(["DRAFT", "QUOTATION_PENDING", "QUOTED", "AWAITING_APPROVAL"]);
export const canEditRequest = (status?: string | null) => EDITABLE.has(status || "DRAFT");
export const canCancelRequest = (status?: string | null) => CANCELLABLE.has(status || "DRAFT");

export const statusTone = (status?: string | null): string => {
  switch (status) {
    case "CONFIRMED":
    case "CONTRACT_APPROVED":
    case "COMPLETED":
    case "RETURNED":
    case "APPROVED":
    case "PAID":
    case "SELECTED":
    case "CONTRACTED":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
    case "CANCELLED":
    case "REJECTED":
    case "SUSPENDED":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
    case "QUOTATION_PENDING":
    case "AWAITING_APPROVAL":
    case "EXTENSION_REQUESTED":
    case "INSPECTION_PENDING":
    case "PENDING_SELECTION":
    case "PENDING_RENTER_APPROVAL":
    case "PENDING_OWNER_APPROVAL":
    case "INITIAL_DEPOSIT_PENDING":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
    case "DRAFT":
    case "CREATED":
      return "bg-muted text-muted-foreground border-border";
    default:
      return "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20";
  }
};

// Renter logins don't return the account id; read it from the JWT if it's there.
export const accountIdFromToken = (token?: string | null): number | undefined => {
  try {
    const part = (token || "").split(".")[1];
    if (!part) return undefined;
    const claims = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    for (const key of ["accountId", "account_id", "id", "userId", "renterId"]) {
      const v = Number(claims?.[key]);
      if (Number.isInteger(v) && v > 0) return v;
    }
  } catch {
    // not a readable JWT
  }
  return undefined;
};

export const formatMoney = (value?: number | null) =>
  value === null || value === undefined || isNaN(Number(value))
    ? "—"
    : `ETB ${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// A contract's total: the final price when set, else the approved or quoted total.
export const contractTotal = (c: { pricing?: { finalAmount?: number | null } | null; totalApprovedPrice?: number | null; totalQuotationPrice?: number | null }) =>
  c.pricing?.finalAmount ?? c.totalApprovedPrice ?? c.totalQuotationPrice ?? null;

// "ADDIS_ABABA" and "Addis_Ababa" both come back from the API.
export const regionName = (value: string | null | undefined, regions: { value: string; label: string }[]) =>
  regions.find((r) => r.value.toLowerCase() === (value || "").toLowerCase())?.label || (value || "").replace(/_/g, " ");

// Request statuses after which nothing more can be decided on quotes.
const QUOTES_CLOSED = new Set(["CANCELLED", "REJECTED", "COMPLETED"]);
export const canDecideQuotes = (status?: string | null) => !QUOTES_CLOSED.has(status || "");
