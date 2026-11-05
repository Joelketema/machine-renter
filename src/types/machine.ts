import { OwnerAccount } from "./account";
import { MachineModel } from "./classification";

export type MachineStatus = "AVAILABLE" | "RENTED" | "MAINTENANCE" | "UNAVAILABLE" | string;
export type MachineRegistrationStatus = "APPROVED" | "PENDING" | "REJECTED" | string;

export interface Machine {
  id: number | string;
  license?: string;
  currentStatus?: MachineStatus;
  registrationStatus?: MachineRegistrationStatus;
  activeLocation?: number | string | null;
  location?: string | null;
  description?: string;
  yearManufactured?: number;
  modelNumber?: string | null;
  serialNumber?: string | null;
  name?: string | null;
  type?: string | null;
  status?: string | null;
  owner?: OwnerAccount | null;
  machineModel?: MachineModel | null;
  // UI and mock compatibility fields
  image?: string;
  title?: string;
  ownerName?: string;
  ownerEmail?: string;
  dailyRate?: number;
  category?: string;
  model?: string | MachineModel | any;
  manufacturer?: any;
  imageUrl?: string;
  year?: number;
  createdAt?: string;
}

export interface CreateMachinePayload {
  license: string;
  modelId: number;
  currentStatus: string;
  yearManufactured: number;
  description?: string;
  activeLocation?: number | null;
}

export interface MachinePageRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string | null;
  sortDirection?: "ASC" | "DESC";
  keyword?: string | null;
}

export interface MachineImageResponse {
  id?: number;
  referenceId?: number | null;
  type?: string;
  status?: string;
  content?: string; // Base64 encoded JPEG string
}
