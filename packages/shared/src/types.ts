export type UserRole = "customer" | "bay_staff" | "manager" | "owner";

export type VehicleCategory = "car" | "bike";

export type VehicleSubType =
  | "hatchback"
  | "sedan"
  | "suv"
  | "muv"
  | "commuter_bike"
  | "sports_bike";

export type WashStage =
  | "queued"
  | "dusting_vacuum"
  | "pressure_spray"
  | "foam_wash"
  | "drying_bay"
  | "final_inspection"
  | "completed"
  | "cancelled";

export type BookingSource = "web" | "mobile" | "walk_in";

export interface WashService {
  id: number;
  slug: string;
  category: VehicleCategory;
  nameEn: string;
  nameMr: string;
  descriptionMr: string;
  includesOuter: boolean;
  includesInner: boolean;
  includesUnderbody: boolean;
  basePrice: number;
  prebookCoins: number;
  durationMins: number;
}

export interface MembershipPlan {
  id: number;
  slug: string;
  category: VehicleCategory;
  nameEn: string;
  nameMr: string;
  durationDays: number;
  washesIncluded: number;
  includesOuter: boolean;
  includesInner: boolean;
  includesUnderbody: boolean;
  price: number;
  discountBadgeMr: string;
}

export interface AccessoryItem {
  id: number;
  slug: string;
  nameEn: string;
  nameMr: string;
  categoryTag: string;
  compatibleVehicleTypes: VehicleSubType[];
  price: number;
  coinsCashback: number;
  stockQty: number;
}

export interface QueueItem {
  id: number;
  tokenNumber: number;
  vehicleCategory: VehicleCategory;
  vehicleType: VehicleSubType;
  vehicleLabel: string;
  serviceNameMr: string;
  stage: WashStage;
  etaMins: number;
  source: BookingSource;
  customerFirstName: string;
  assignedStaff?: Partial<Record<WashStage, string>>;
}

export interface EmployeeMetric {
  id: string;
  name: string;
  primaryStageMr: string;
  completedVehicles: number;
  avgMinutes: number;
  avgRating: number;
}

export interface OwnerAnalyticsSnapshot {
  totalWashes: number;
  carWashes: number;
  bikeWashes: number;
  washRevenue: number;
  accessoriesRevenue: number;
  repeatRatePct: number;
  repeatCustomers: number;
  newCustomers: number;
  coinsIssued: number;
  freeWashMilestoneCount: number;
  vehicleTypes: Array<{ label: string; category: VehicleCategory; count: number }>;
  employees: EmployeeMetric[];
}
