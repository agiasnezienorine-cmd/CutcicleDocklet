/* CuticleDocklet — Domain Types Verified Against Research Paper (BR1–BR21 & Table 3)
 * Note: Provisional / computed presentation fields are explicitly commented.
 */

export type BookingSource = 'Instagram' | 'Social Media' | 'In Person';
export type AppointmentStatus = 'Booked' | 'Completed' | 'Cancelled' | 'No-show';
export type PaymentMethod = 'Cash' | 'GCash';

/** Provisional status types (NOT columns in Table 3; pending backend confirmation) */
export type ProvisionalPaymentStatus =
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  | 'partially_refunded'
  | 'refunded';

export type ProvisionalTransactionStatus = 'pending' | 'completed' | 'failed' | 'voided';
export type ProvisionalRefundStatus = 'pending' | 'processed' | 'rejected';

export interface Customer {
  id: number;
  fullName: string;
  address: string;
  contactNo: string | null;
  allergies: string;
  preferences: string | null;
  specialRequests: string | null;
  /** Computed / presentation fields (pending backend confirmation) */
  totalAppointments?: number;
  lastVisitDate?: string | null;
  outstandingBalance?: number;
}

export interface StudioService {
  id: number;
  serviceName: string;
  price: number;
  durationHours: number;
  /** Provisional: not in current Table 3 physical schema */
  isActive?: boolean;
}

export interface AppointmentServiceItem {
  serviceId: number;
  serviceName: string;
  durationHours: number;
  /** BR7: UnitPrice snapshotted at booking time (or ₱300 when BR4 applies) */
  unitPrice: number;
}

export interface Appointment {
  id: number;
  customerId: number;
  customerName: string;
  apptDateTime: string;
  apptEndTime: string;
  bookingSource: BookingSource;
  withHairService: boolean;
  designNote: string | null;
  designReceived: boolean;
  status: AppointmentStatus;
  services: AppointmentServiceItem[];
  /** Authoritative backend-computed totals (presentation) */
  serviceTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus?: ProvisionalPaymentStatus;
}

export interface PaymentRecord {
  id: number;
  appointmentId: number;
  customerId: number;
  customerName: string;
  paymentDate: string;
  amount: number;
  method: PaymentMethod;
  /** Provisional */
  transactionStatus?: ProvisionalTransactionStatus;
}

export interface RefundRecord {
  id: number;
  paymentId: number;
  appointmentId: number;
  customerName: string;
  refundDate: string;
  amount: number;
  /** Table 3 checks 'Cash' | 'GCash'; BR21 prose leaves values unspecified (pending confirmation) */
  method: string;
  reason: string;
  /** Provisional */
  refundStatus?: ProvisionalRefundStatus;
}

export interface Supplier {
  id: number;
  supplierName: string;
  platform: string;
}

export interface Supply {
  id: number;
  supplyName: string;
  brand: string | null;
  quantity: number;
  reorderLevel: number;
  isActive: boolean;
}

export interface PurchaseItem {
  supplyId: number;
  supplyName: string;
  quantity: number;
  /** BR17: Actual amount paid per item including shipping & after vouchers/discounts */
  unitCost: number;
}

export interface Purchase {
  id: number;
  supplierId: number;
  supplierName: string;
  platform: string;
  purchaseDate: string;
  items: PurchaseItem[];
  totalCost: number;
}

export interface SupplyUsage {
  id: number;
  supplyId: number;
  supplyName: string;
  usageDate: string;
  quantityUsed: number;
  reason: string;
}

/** Lightweight counts displayed on the Centralized Studio Entrance objects */
export interface StudioEntranceCounts {
  todayBookingsCount: number;
  pendingDesignCount: number;
  totalClientsCount: number;
  servicesCount: number;
  unpaidAppointmentsCount: number;
  activeLowStockCount: number;
  monthlyEarnings: number;
}
