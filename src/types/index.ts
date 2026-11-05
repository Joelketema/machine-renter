export interface User {
  id?: string;
  name: string;
  email: string;
  role?: string;
  phone?: string;
  avatar?: string;
  status?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  preAuthJwtToken: string | null;
  tempEmail: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginPayload {
  username: string;
  password?: string;
}

export interface OtpPayload {
  jwtToken: string;
  otp: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export * from "./machine";

export interface RentalRequest {
  id: string;
  machineId: string;
  machineTitle: string;
  renterName: string;
  renterEmail: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalAmount: number;
  status: "pending" | "active" | "completed" | "cancelled";
  paymentStatus: "paid" | "pending" | "refunded";
  createdAt: string;
}

export interface Account {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "owner" | "renter" | "admin";
  status: "active" | "pending" | "suspended";
  kycVerified: boolean;
  joinedAt: string;
  listingsCount: number;
  rentalsCount: number;
}

export interface DashboardStats {
  totalMachines: number;
  pendingMachineApprovals: number;
  activeRentals: number;
  pendingRentalApprovals: number;
  totalRevenue: number;
  revenueChangeMonth: number;
  totalAccounts: number;
  systemStatus: "operational" | "degraded" | "maintenance";
}

export * from "./classification";
export * from "./account";
