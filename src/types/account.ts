import { RentalRequestCreatePayload } from "./rentRequest";
export interface StaffAccount {
  id: number | string;
  employeeId: string;
  firstName: string;
  middleName?: string;
  mobile: string;
  email?: string | null;
  active: boolean;
  deleted?: boolean;
  dateCreated?: string;
  dateUpdated?: string | null;
  assignedRoles?: any[];
}

export interface RenterAccount {
  id: number | string;
  username: string;
  businessName: string;
  businessSector?: string;
  businessType?: string;
  organizationType?: string;
  email?: string;
  mobile: string;
  tin?: string;
  registrationStatus: "PENDING" | "APPROVED" | "REJECTED" | string;
  address?: string;
  city?: string;
  region?: string;
  woreda?: string;
  language?: string;
}

export interface OwnerAccount {
  id: number | string;
  username: string;
  businessName: string;
  businessSector?: string;
  businessType?: string;
  organizationType?: string;
  email?: string;
  mobile: string;
  tin?: string;
  registrationStatus: "PENDING" | "APPROVED" | "REJECTED" | string;
  address?: string;
  city?: string;
  region?: string;
  woreda?: string;
  language?: string;
  country?: string;
}

export interface AccountPageRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: "ASC" | "DESC";
  keyword?: string;
}

export interface PagedResult<T> {
  apiPageRequest?: {
    keyword?: string | null;
    pageNumber: number;
    pageSize: number;
    sortBy?: string | null;
    sortDirection?: "ASC" | "DESC";
  };
  result: T[];
}

export interface CreateStaffPayload {
  firstName: string;
  middleName?: string;
  employeeId: string;
  active: boolean;
  password?: string;
  email?: string;
  mobile: string;
}

export interface CreateRenterPayload {
  password?: string;
  username: string;
  mobile: string;
  email?: string;
  language?: string;
  address?: string;
  city?: string;
  region?: string;
  woreda?: string;
  businessName: string;
  tin?: string;
  businessType?: string;
  organizationType?: string;
  businessSector?: string;
}

export interface CreateOwnerPayload {
  password?: string;
  username: string;
  mobile: string;
  email?: string;
  language?: string;
  address?: string;
  businessName: string;
  city?: string;
  region?: string;
  woreda?: string;
  tin?: string;
}

// POST public/accounts/renter/register (RenterAccountCreateModel).
// `request` is optional: a renter can register and submit a rental request in one call.
export interface RenterRegisterPayload {
  username: string;
  mobile: string;
  businessName: string;
  region: string;
  city?: string;
  address?: string;
  email?: string;
  // The spec still marks this required; renters sign in with OTP, so it's sent empty.
  password: string;
  request?: RentalRequestCreatePayload;
}

export interface ConfirmMobilePayload {
  mobile: string;
  otp: string;
}
