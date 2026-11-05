import { z } from "zod";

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
export const renterRegisterSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").trim(),
  mobile: z
    .string()
    .min(9, "Phone must be at least 9 digits")
    .max(15, "Phone cannot exceed 15 digits")
    .regex(/^\d+$/, "Phone must contain digits only without plus sign or spaces"),
  businessName: z.string().optional(),
  tin: z.string().optional(),
  businessType: z.string().optional(),
  organizationType: z.string().optional(),
  businessSector: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),
  woreda: z.string().optional(),
  address: z.string().optional(),
});

export type RenterRegisterFormData = z.infer<typeof renterRegisterSchema>;

export const confirmMobileSchema = z.object({
  mobile: z.string().min(9, "Phone number is required"),
  otp: z
    .string()
    .min(4, "OTP code must be at least 4 digits")
    .max(8, "OTP code cannot exceed 8 digits")
    .regex(/^\d+$/, "OTP must contain digits only"),
});

export type ConfirmMobileFormData = z.infer<typeof confirmMobileSchema>;
