import { z } from "zod";

export const createMachineSchema = z.object({
  license: z.string().min(2, "License plate is required"),
  modelId: z.number().min(1, "Please select a machine model"),
  currentStatus: z.string().min(1, "Status is required"),
  yearManufactured: z
    .number()
    .min(1950, "Year must be 1950 or later")
    .max(new Date().getFullYear() + 1, "Year cannot be in future"),
  description: z.string().optional(),
  activeLocation: z.number().nullable().optional(),
});

export type CreateMachineFormData = z.infer<typeof createMachineSchema>;
