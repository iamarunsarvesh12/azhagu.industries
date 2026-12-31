export type Role = 'admin' | 'worker';

export interface User {
  username: string;
  name: string;
  role: Role;
}

export const CART_TYPES = [
  'Glass – Three Wheel',
  'Steel – Three Wheel',
  'Glass – Four Wheel',
  'Steel – Four Wheel',
  'WOT – Three Wheel',
  'WT – Three Wheel',
  'WOT – Four Wheel',
  'WT – Four Wheel',
  'WB – Four Wheel',
] as const;

export type CartType = (typeof CART_TYPES)[number];

export const CART_STATUSES = ['Active', 'Inactive', 'Unidentified'] as const;
export type CartStatus = (typeof CART_STATUSES)[number];

export const RENT_CYCLES = ['daily', 'weekly', 'monthly'] as const;
export type RentCycle = (typeof RENT_CYCLES)[number];

export interface Cart {
  cno: string;
  ctype: CartType;
  status: CartStatus;
}

export interface Customer {
  rentalId: string; // Internal only; never display in UI
  cno: string;
  name: string;
  phone: string;
  altPhone?: string;
  startDate: string; // YYYY-MM-DD
  closeDate: string | null; // YYYY-MM-DD or null if open
  advance: number;
  rent: number;
  rentCycle: RentCycle;
  timing: string;
  place: string;
  address: string;
  photo?: string;
  idProof?: string;
}

export interface Due {
  id: string;
  rentalId: string;
  pendingDate: string; // YYYY-MM-DD
  amount: number;
}

export interface Payment {
  id: string;
  rentalId: string;
  creditDate: string; // YYYY-MM-DD
  amount: number;
  recordedBy: string;
  cancelled: boolean;
  cancelReason?: string;
}

export type OccupancyStatus = 'Free' | 'Rented';
export type PaymentStanding = 'Paid' | 'Unpaid';

export interface CartView extends Cart {
  occupancy: OccupancyStatus;
  currentCustomerName?: string;
  currentCustomerPhone?: string;
  hasHistory: boolean;
}

export interface DueAllocation {
  due: Due;
  paidAmount: number;
  remainingAmount: number;
  isCleared: boolean;
}

export interface CustomerView extends Customer {
  cartType: CartType;
  isOpen: boolean;
  totalDue: number;
  totalPaid: number;
  pendingAmount: number;
  pendingCount: number;
  standing: PaymentStanding;
  dueAllocations: DueAllocation[];
}

export interface PaymentView extends Payment {
  cno: string;
  customerName: string;
  customerPhone: string;
  isOpenRental: boolean;
}

export interface PendingDueRow {
  cno: string;
  customerName: string;
  customerPhone: string;
  rentCycle: RentCycle;
  rent: number;
  pendingCount: number;
  pendingAmount: number;
  oldestPendingDate: string;
  standing: PaymentStanding;
  isOpenRental: boolean;
}

export interface SettlementSummary {
  advance: number;
  pendingAmount: number;
  refundAmount: number;
  balanceDue: number;
}

export interface CnoProfileData {
  cart: CartView;
  activeCustomer: CustomerView | null;
  pastCustomers: CustomerView[];
  payments: PaymentView[];
  pendingDues: DueAllocation[];
}

export interface DashboardData {
  // KPI Fields added:
  totalCarts: number;
  activeCarts: number;
  inactiveCarts: number;
  unidentifiedCarts: number;
  totalCustomers: number;
  totalRent: number;
  totalPaymentsReceived: number;
  totalPendingPayments: number;
  recentCustomers: CustomerView[];
  recentPayments: PaymentView[];
  pendingRows: PendingDueRow[];
}

export interface GlobalSearchResult {
  type: 'cart' | 'customer';
  cno: string;
  title: string;
  subtitle: string;
  badge: string;
}
