import { z } from "zod";

/**
 * Username for registration: letters and numbers only (no spaces, "/", "-" or other symbols),
 * 3 to 40 characters, or any valid email address.
 * Messages are keys: usernameMin, usernameMax, usernameFormat.
 */
const USERNAME_MAX = 40;
export const usernameField = z
  .string()
  .trim()
  .superRefine((v, ctx) => {
    if (v.includes("@")) {
      if (!z.string().email().safeParse(v).success) ctx.addIssue({ code: "custom", message: "usernameFormat" });
      return;
    }
    if (v.length < 3) ctx.addIssue({ code: "custom", message: "usernameMin" });
    else if (v.length > USERNAME_MAX) ctx.addIssue({ code: "custom", message: "usernameMax" });
    else if (!/^[A-Za-z0-9]+$/.test(v)) ctx.addIssue({ code: "custom", message: "usernameFormat" });
  });

export const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required")
    .trim(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const otpSchema = z.object({
  otp: z
    .string()
    .min(4, "Verification code must be at least 4 digits")
    .max(8, "Verification code cannot exceed 8 digits")
    .regex(/^\d+$/, "Verification code must contain only numbers"),
});

export type OtpFormData = z.infer<typeof otpSchema>;

export const machineFilterSchema = z.object({
  search: z.string().optional(),
  type: z.string().optional(),
  classificationId: z.string().optional(),
  manufacturerId: z.string().optional(),
});

export type MachineFilterData = z.infer<typeof machineFilterSchema>;

// Staff Creation Schema
export const createStaffSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  middleName: z.string().optional(),
  employeeId: z.string().min(1, "Employee ID is required"),
  mobile: z
    .string()
    .min(9, "Phone must be at least 9 digits")
    .max(15, "Phone cannot exceed 15 digits")
    .regex(/^\d+$/, "Phone must contain digits only without plus sign or spaces"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  active: z.boolean(),
});

export type CreateStaffFormData = z.infer<typeof createStaffSchema>;

// Renter Creation Schema
export const createRenterSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Valid email address is required"),
  mobile: z
    .string()
    .min(9, "Phone must be at least 9 digits")
    .max(15, "Phone cannot exceed 15 digits")
    .regex(/^\d+$/, "Phone must contain digits only without plus sign or spaces"),
  tin: z.string().min(5, "Valid TIN number is required"),
  businessType: z.string(),
  organizationType: z.string(),
  businessSector: z.string(),
  city: z.string(),
  region: z.string(),
  woreda: z.string().optional(),
  address: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  language: z.string(),
});

export type CreateRenterFormData = z.infer<typeof createRenterSchema>;

// Owner Creation Schema
export const createOwnerSchema = z.object({
  businessName: z.string().min(2, "Company or business name is required"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Valid email address is required"),
  mobile: z
    .string()
    .min(9, "Phone must be at least 9 digits")
    .max(15, "Phone cannot exceed 15 digits")
    .regex(/^\d+$/, "Phone must contain digits only without plus sign or spaces"),
  tin: z.string().min(5, "Valid TIN number is required"),
  city: z.string(),
  region: z.string(),
  woreda: z.string().optional(),
  address: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  language: z.string(),
});

export type CreateOwnerFormData = z.infer<typeof createOwnerSchema>;

export * from "./machineSchema";

// Machine Renter Self-Registration Schema
// Error messages are keys into t.auth.register.errors so they show in the chosen language.
const wholeNumber = (v: string) => /^\d+$/.test(v) && Number(v) > 0;

export const registerRequestItemSchema = z
  .object({
    // Only narrows the machine type list; not sent to the API.
    category: z.string(),
    subClassificationId: z.string().min(1, "chooseType"),
    // "" = any model of that type (sent as null)
    machineModelId: z.string(),
    quantity: z.string().refine(wholeNumber, "quantityInvalid"),
    billingUnit: z.string().min(1, "required"),
    shiftType: z.string().min(1, "required"),
    expectedStartDate: z.string().min(1, "startRequired"),
    expectedEndDate: z.string(),
    // true = renter doesn't know the end date yet (sent as an open-ended rental)
    endDateUnknown: z.boolean(),
    remarks: z.string(),
  })
  .superRefine((i, ctx) => {
    if (!i.endDateUnknown && !i.expectedEndDate) {
      ctx.addIssue({ code: "custom", message: "endRequired", path: ["expectedEndDate"] });
    }
    if (!i.endDateUnknown && i.expectedEndDate && i.expectedStartDate && i.expectedEndDate < i.expectedStartDate) {
      ctx.addIssue({ code: "custom", message: "endBeforeStart", path: ["expectedEndDate"] });
    }
  });

export const renterRegisterSchema = z
  .object({
    username: usernameField,
    mobile: z.string().trim().regex(/^\d{9,15}$/, "mobileInvalid"),
    businessName: z.string().trim().min(2, "businessNameRequired"),
    email: z.union([z.literal(""), z.string().trim().email("emailInvalid")]),
    region: z.string().min(1, "required"),
    city: z.string(),
    address: z.string(),

    includeRequest: z.boolean(),
    projectName: z.string(),
    projectDescription: z.string(),
    projectRegion: z.string(),
    projectCity: z.string(),
    projectWoreda: z.string(),
    purpose: z.string(),
    specialInstructions: z.string(),
    paymentTerm: z.string(),
    requiresOperator: z.boolean(),
    operatorFoodProvided: z.boolean(),
    operatorResidentProvided: z.boolean(),
    fuelProvided: z.boolean(),
    transportationRequired: z.boolean(),
    items: z.array(registerRequestItemSchema),
  })
  .superRefine((d, ctx) => {
    if (!d.includeRequest) return;
    if (d.projectName.trim().length < 2)
      ctx.addIssue({ code: "custom", message: "projectNameRequired", path: ["projectName"] });
    if (!d.projectRegion) ctx.addIssue({ code: "custom", message: "required", path: ["projectRegion"] });
    if (d.purpose.trim().length < 2)
      ctx.addIssue({ code: "custom", message: "purposeRequired", path: ["purpose"] });
    if (d.items.length === 0) ctx.addIssue({ code: "custom", message: "addMachine", path: ["items"] });
  });

export type RenterRegisterFormData = z.infer<typeof renterRegisterSchema>;
export type RegisterRequestItemFormData = z.infer<typeof registerRequestItemSchema>;

// New request from inside the portal (the renter is already signed in).
export const createRequestSchema = z
  .object({
    projectMode: z.enum(["existing", "new"]),
    projectId: z.string(),
    projectName: z.string(),
    projectDescription: z.string(),
    projectRegion: z.string(),
    projectCity: z.string(),
    projectWoreda: z.string(),
    purpose: z.string(),
    specialInstructions: z.string(),
    paymentTerm: z.string(),
    requiresOperator: z.boolean(),
    operatorFoodProvided: z.boolean(),
    operatorResidentProvided: z.boolean(),
    fuelProvided: z.boolean(),
    transportationRequired: z.boolean(),
    items: z.array(registerRequestItemSchema).min(1, "addMachine"),
  })
  .superRefine((d, ctx) => {
    if (d.projectMode === "existing" && !d.projectId)
      ctx.addIssue({ code: "custom", message: "chooseProject", path: ["projectId"] });
    if (d.projectMode === "new") {
      if (d.projectName.trim().length < 2)
        ctx.addIssue({ code: "custom", message: "projectNameRequired", path: ["projectName"] });
      if (!d.projectRegion) ctx.addIssue({ code: "custom", message: "required", path: ["projectRegion"] });
    }
    if (d.purpose.trim().length < 2)
      ctx.addIssue({ code: "custom", message: "purposeRequired", path: ["purpose"] });
  });

export type CreateRequestFormData = z.infer<typeof createRequestSchema>;

// "Add machine" on an existing request: one row.
export const addRequestItemSchema = z.object({ items: z.array(registerRequestItemSchema).length(1) });
export type AddRequestItemFormData = z.infer<typeof addRequestItemSchema>;

export const confirmMobileSchema = z.object({
  mobile: z.string().min(9, "Phone number is required"),
  otp: z
    .string()
    .min(4, "OTP code must be at least 4 digits")
    .max(8, "OTP code cannot exceed 8 digits")
    .regex(/^\d+$/, "OTP must contain digits only"),
});

export type ConfirmMobileFormData = z.infer<typeof confirmMobileSchema>;
