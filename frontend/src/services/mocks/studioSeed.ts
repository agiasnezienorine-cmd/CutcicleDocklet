/* Sample Mock Data for cLaws & Order Nail Studio (Strictly BR1–BR21 Compliant)
 * Appendix C Notice: Sample data only — zero real customer data is used.
 */

import type {
  Appointment,
  Customer,
  PaymentRecord,
  Purchase,
  RefundRecord,
  StudioService,
  Supplier,
  Supply,
  SupplyUsage,
} from '../../types/domain';

export const SEED_SERVICES: StudioService[] = [
  { id: 1, serviceName: 'Softgel Extensions', price: 350, durationHours: 2.5 },
  { id: 2, serviceName: 'Gel Polish', price: 350, durationHours: 2.0 },
  { id: 3, serviceName: 'Press-ons', price: 350, durationHours: 2.0 },
  { id: 4, serviceName: 'Removal', price: 150, durationHours: 0.5 },
];

export const SEED_CUSTOMERS: Customer[] = [
  {
    id: 1,
    fullName: 'Mia Santos',
    address: 'Tibanga, Iligan City',
    contactNo: '09171234567',
    allergies: 'None',
    preferences: 'Almond shape, sheer neutral & cat-eye shades',
    specialRequests: 'Prefers afternoon appointments',
    totalAppointments: 3,
    lastVisitDate: '2026-12-01',
    outstandingBalance: 350,
  },
  {
    id: 2,
    fullName: 'Claire Reyes',
    address: 'Poblacion, Iligan City',
    contactNo: null,
    allergies: 'Sensitive to harsh acetone',
    preferences: 'Short square, glossy gel polish',
    specialRequests: null,
    totalAppointments: 2,
    lastVisitDate: '2026-12-01',
    outstandingBalance: 0,
  },
  {
    id: 3,
    fullName: 'Hana Cruz',
    address: 'San Miguel, Iligan City',
    contactNo: '09185550199',
    allergies: 'None',
    preferences: 'Press-ons with bow charms',
    specialRequests: 'Sends inspo via Instagram DM',
    totalAppointments: 2,
    lastVisitDate: '2026-11-28',
    outstandingBalance: 0,
  },
  {
    id: 4,
    fullName: 'Bea Mendoza',
    address: 'Palao, Iligan City',
    contactNo: '09204441122',
    allergies: 'Mild dust sensitivity',
    preferences: 'Soft pink French tips',
    specialRequests: 'Books alongside hair service when available',
    totalAppointments: 1,
    lastVisitDate: '2026-11-25',
    outstandingBalance: 0,
  },
];

export const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 101,
    customerId: 1,
    customerName: 'Mia Santos',
    apptDateTime: '2026-12-01T10:00:00',
    apptEndTime: '2026-12-01T13:00:00',
    bookingSource: 'Instagram',
    withHairService: false,
    designNote: 'Sheer milky pink almond set with subtle silver star charm',
    designReceived: false,
    status: 'Booked',
    services: [
      { serviceId: 1, serviceName: 'Softgel Extensions', durationHours: 2.5, unitPrice: 350 },
      { serviceId: 4, serviceName: 'Removal', durationHours: 0.5, unitPrice: 150 },
    ],
    serviceTotal: 500,
    amountPaid: 150,
    balanceDue: 350,
    paymentStatus: 'partially_paid',
  },
  {
    id: 102,
    customerId: 2,
    customerName: 'Claire Reyes',
    apptDateTime: '2026-12-01T14:00:00',
    apptEndTime: '2026-12-01T16:00:00',
    bookingSource: 'Social Media',
    withHairService: false,
    designNote: 'Glossy cherry-red short square gel polish',
    designReceived: true,
    status: 'Booked',
    services: [{ serviceId: 2, serviceName: 'Gel Polish', durationHours: 2.0, unitPrice: 350 }],
    serviceTotal: 350,
    amountPaid: 350,
    balanceDue: 0,
    paymentStatus: 'paid',
  },
  {
    id: 103,
    customerId: 4,
    customerName: 'Bea Mendoza',
    apptDateTime: '2026-12-03T13:30:00',
    apptEndTime: '2026-12-03T15:30:00',
    bookingSource: 'In Person',
    withHairService: true,
    designNote: 'Soft blush French tips (with hair service)',
    designReceived: true,
    status: 'Booked',
    services: [{ serviceId: 2, serviceName: 'Gel Polish', durationHours: 2.0, unitPrice: 300 }],
    serviceTotal: 300,
    amountPaid: 0,
    balanceDue: 300,
    paymentStatus: 'unpaid',
  },
  {
    id: 104,
    customerId: 3,
    customerName: 'Hana Cruz',
    apptDateTime: '2026-11-28T10:00:00',
    apptEndTime: '2026-11-28T12:00:00',
    bookingSource: 'Instagram',
    withHairService: false,
    designNote: 'Pearl bow press-on custom set',
    designReceived: true,
    status: 'Completed',
    services: [{ serviceId: 3, serviceName: 'Press-ons', durationHours: 2.0, unitPrice: 350 }],
    serviceTotal: 350,
    amountPaid: 350,
    balanceDue: 0,
    paymentStatus: 'paid',
  },
];

export const SEED_PAYMENTS: PaymentRecord[] = [
  {
    id: 301,
    appointmentId: 101,
    customerId: 1,
    customerName: 'Mia Santos',
    paymentDate: '2026-12-01',
    amount: 150,
    method: 'GCash',
    transactionStatus: 'completed',
  },
  {
    id: 302,
    appointmentId: 102,
    customerId: 2,
    customerName: 'Claire Reyes',
    paymentDate: '2026-12-01',
    amount: 350,
    method: 'Cash',
    transactionStatus: 'completed',
  },
  {
    id: 303,
    appointmentId: 104,
    customerId: 3,
    customerName: 'Hana Cruz',
    paymentDate: '2026-11-28',
    amount: 350,
    method: 'GCash',
    transactionStatus: 'completed',
  },
];

export const SEED_REFUNDS: RefundRecord[] = [
  {
    id: 11,
    paymentId: 303,
    appointmentId: 104,
    customerName: 'Hana Cruz',
    refundDate: '2026-11-29',
    amount: 100,
    method: 'GCash',
    reason: 'Partial goodwill adjustment after charm fell off',
    refundStatus: 'processed',
  },
];

export const SEED_SUPPLIERS: Supplier[] = [
  { id: 1, supplierName: 'Born Pretty Official Store', platform: 'Shopee' },
  { id: 2, supplierName: 'Ur Sugar Nail Supply PH', platform: 'Shopee' },
];

export const SEED_SUPPLIES: Supply[] = [
  { id: 1, supplyName: '3-in-1 Nail Prep', brand: 'Born Pretty', quantity: 1, reorderLevel: 2, isActive: true },
  { id: 2, supplyName: 'Base Coat', brand: 'Ur Sugar', quantity: 3, reorderLevel: 2, isActive: true },
  { id: 3, supplyName: 'Clear Cat Eye Gel T16', brand: 'Bomd', quantity: 1, reorderLevel: 2, isActive: true },
  { id: 4, supplyName: 'Lint-free Wipes', brand: null, quantity: 4, reorderLevel: 2, isActive: true },
  { id: 5, supplyName: 'Chrome Powder (Old Batch)', brand: null, quantity: 1, reorderLevel: 2, isActive: false },
];

export const SEED_PURCHASES: Purchase[] = [
  {
    id: 41,
    supplierId: 1,
    supplierName: 'Born Pretty Official Store',
    platform: 'Shopee',
    purchaseDate: '2026-11-24',
    items: [
      { supplyId: 1, supplyName: '3-in-1 Nail Prep', quantity: 2, unitCost: 145 },
      { supplyId: 4, supplyName: 'Lint-free Wipes', quantity: 2, unitCost: 80 },
    ],
    totalCost: 450,
  },
];

export const SEED_SUPPLY_USAGE: SupplyUsage[] = [
  {
    id: 71,
    supplyId: 1,
    supplyName: '3-in-1 Nail Prep',
    usageDate: '2026-11-28',
    quantityUsed: 1,
    reason: 'Used during client bookings',
  },
];
