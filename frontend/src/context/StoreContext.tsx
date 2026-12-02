import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAlerts } from './AlertContext';

export type BookingSource = 'Instagram' | 'Social Media' | 'In Person';
export type AppointmentStatus = 'Booked' | 'Completed' | 'Cancelled' | 'No-show';
export type PaymentMethod = 'Cash' | 'GCash';

export interface CustomerRow {
  CustomerID: number;
  FullName: string;
  Address: string;
  ContactNo: string;
  Allergies: string;
  Preferences: string;
  SpecialRequests: string;
}

export interface ServiceRow {
  ServiceID: number;
  ServiceName: string;
  Price: number;
  DurationHours: number;
}

export interface AppointmentRow {
  AppointmentID: number;
  CustomerID: number;
  ApptDateTime: string; // YYYY-MM-DDTHH:mm
  ApptEndTime: string;  // YYYY-MM-DDTHH:mm
  BookingSource: BookingSource;
  WithHairService: boolean;
  DesignNote: string;
  DesignReceived: boolean;
  InspoImageUrl?: string;
  InspoFileName?: string;
  Status: AppointmentStatus;
}

export interface AppointmentServiceRow {
  AppointmentID: number;
  ServiceID: number;
  UnitPrice: number;
}

export interface PaymentRow {
  PaymentID: number;
  AppointmentID: number;
  PaymentDate: string;
  Amount: number;
  Method: PaymentMethod;
}

export interface RefundRow {
  RefundID: number;
  PaymentID: number;
  RefundDate: string;
  Amount: number;
  Method: PaymentMethod;
  Reason: string;
}

export interface SupplierRow {
  SupplierID: number;
  SupplierName: string;
  Platform: string;
}

export interface SupplyRow {
  SupplyID: number;
  SupplyName: string;
  Brand: string;
  Quantity: number;
  ReorderLevel: number;
  IsActive: boolean;
}

export interface PurchaseRow {
  PurchaseID: number;
  SupplierID: number;
  PurchaseDate: string;
}

export interface PurchaseItemRow {
  PurchaseID: number;
  SupplyID: number;
  Quantity: number;
  UnitCost: number;
}

export interface SupplyUsageRow {
  UsageID: number;
  SupplyID: number;
  UsageDate: string;
  QuantityUsed: number;
  Reason: string;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface StoreState {
  isAuthenticated: boolean;
  customers: CustomerRow[];
  services: ServiceRow[];
  appointments: AppointmentRow[];
  appointmentServices: AppointmentServiceRow[];
  payments: PaymentRow[];
  refunds: RefundRow[];
  suppliers: SupplierRow[];
  supplies: SupplyRow[];
  purchases: PurchaseRow[];
  purchaseItems: PurchaseItemRow[];
  supplyUsage: SupplyUsageRow[];
}

const STORAGE_KEY = 'cuticledocklet_phase1_store_v1';

const INITIAL_STATE: StoreState = {
  isAuthenticated: false,
  customers: [
    {
      CustomerID: 1,
      FullName: 'Mia Santos',
      Address: 'Tibanga, Iligan City',
      ContactNo: '09171234567',
      Allergies: 'None',
      Preferences: 'Almond shape, sheer milky neutral & cat-eye',
      SpecialRequests: 'Prefers afternoon slots',
    },
    {
      CustomerID: 2,
      FullName: 'Claire Reyes',
      Address: 'Pala-o, Iligan City',
      ContactNo: '09182345678',
      Allergies: 'Sensitive to harsh acetone',
      Preferences: 'Short square, glossy cherry-red gel polish',
      SpecialRequests: 'Use gentle soak-off wrap',
    },
    {
      CustomerID: 3,
      FullName: 'Hana Cruz',
      Address: 'San Miguel, Iligan City',
      ContactNo: '09195550199',
      Allergies: 'None',
      Preferences: 'Press-on nails with pearl bow charms',
      SpecialRequests: 'Sends inspo via Instagram DM',
    },
    {
      CustomerID: 4,
      FullName: 'Bea Mendoza',
      Address: 'Suarez, Iligan City',
      ContactNo: '09204441122',
      Allergies: 'Mild acrylic dust sensitivity',
      Preferences: 'Soft blush French tips',
      SpecialRequests: 'Usually books nail + hair service promo',
    },
  ],
  services: [
    { ServiceID: 1, ServiceName: 'Softgel Extensions', Price: 350, DurationHours: 2.5 },
    { ServiceID: 2, ServiceName: 'Gel Polish', Price: 350, DurationHours: 2.0 },
    { ServiceID: 3, ServiceName: 'Press-On Nails', Price: 350, DurationHours: 2.0 },
    { ServiceID: 4, ServiceName: 'Removal', Price: 150, DurationHours: 0.5 },
  ],
  appointments: [
    {
      AppointmentID: 101,
      CustomerID: 1,
      ApptDateTime: '2026-12-02T10:00',
      ApptEndTime: '2026-12-02T13:00',
      BookingSource: 'Instagram',
      WithHairService: false,
      DesignNote: 'Milky pink almond set with subtle silver star charm',
      DesignReceived: false,
      Status: 'Booked',
    },
    {
      AppointmentID: 102,
      CustomerID: 2,
      ApptDateTime: '2026-12-02T14:00',
      ApptEndTime: '2026-12-02T16:00',
      BookingSource: 'Social Media',
      WithHairService: false,
      DesignNote: 'Glossy cherry-red short square gel polish',
      DesignReceived: true,
      Status: 'Booked',
    },
    {
      AppointmentID: 103,
      CustomerID: 4,
      ApptDateTime: '2026-12-03T13:30',
      ApptEndTime: '2026-12-03T15:30',
      BookingSource: 'In Person',
      WithHairService: true,
      DesignNote: 'Soft blush French tips alongside hair service',
      DesignReceived: true,
      Status: 'Booked',
    },
    {
      AppointmentID: 104,
      CustomerID: 3,
      ApptDateTime: '2026-11-28T10:00',
      ApptEndTime: '2026-11-28T12:00',
      BookingSource: 'Instagram',
      WithHairService: false,
      DesignNote: 'Custom pearl bow press-on set',
      DesignReceived: true,
      Status: 'Completed',
    },
  ],
  appointmentServices: [
    { AppointmentID: 101, ServiceID: 1, UnitPrice: 350 },
    { AppointmentID: 101, ServiceID: 4, UnitPrice: 150 },
    { AppointmentID: 102, ServiceID: 2, UnitPrice: 350 },
    { AppointmentID: 103, ServiceID: 2, UnitPrice: 300 },
    { AppointmentID: 104, ServiceID: 3, UnitPrice: 350 },
  ],
  payments: [
    { PaymentID: 301, AppointmentID: 101, PaymentDate: '2026-12-01', Amount: 150, Method: 'GCash' },
    { PaymentID: 302, AppointmentID: 102, PaymentDate: '2026-12-02', Amount: 350, Method: 'Cash' },
    { PaymentID: 303, AppointmentID: 104, PaymentDate: '2026-11-28', Amount: 350, Method: 'GCash' },
  ],
  refunds: [
    {
      RefundID: 11,
      PaymentID: 303,
      RefundDate: '2026-11-29',
      Amount: 100,
      Method: 'GCash',
      Reason: 'Partial goodwill refund after charm detached',
    },
  ],
  suppliers: [
    { SupplierID: 1, SupplierName: 'Born Pretty Official Store', Platform: 'Shopee' },
    { SupplierID: 2, SupplierName: 'Ur Sugar Nail Supply PH', Platform: 'Shopee' },
    { SupplierID: 3, SupplierName: 'Bomd Nails Philippines', Platform: 'Shopee' },
  ],
  supplies: [
    { SupplyID: 1, SupplyName: 'Bomd Clear Cat Eye', Brand: 'Bomd', Quantity: 1, ReorderLevel: 2, IsActive: true },
    { SupplyID: 2, SupplyName: 'Ur Sugar Base Coat', Brand: 'Ur Sugar', Quantity: 3, ReorderLevel: 2, IsActive: true },
    { SupplyID: 3, SupplyName: 'Ur Sugar Top Coat', Brand: 'Ur Sugar', Quantity: 2, ReorderLevel: 2, IsActive: true },
    { SupplyID: 4, SupplyName: 'Koskoe Almond Tips', Brand: 'Koskoe', Quantity: 1, ReorderLevel: 2, IsActive: true },
    { SupplyID: 5, SupplyName: 'Lint-Free Wipes', Brand: 'Generic', Quantity: 5, ReorderLevel: 2, IsActive: true },
    { SupplyID: 6, SupplyName: 'Acetone', Brand: 'Comark', Quantity: 1, ReorderLevel: 2, IsActive: true },
    { SupplyID: 7, SupplyName: 'Chrome Powder (Old Batch)', Brand: 'No Brand', Quantity: 1, ReorderLevel: 2, IsActive: false },
  ],
  purchases: [{ PurchaseID: 41, SupplierID: 2, PurchaseDate: '2026-11-24' }],
  purchaseItems: [
    { PurchaseID: 41, SupplyID: 2, Quantity: 2, UnitCost: 145 },
    { PurchaseID: 41, SupplyID: 5, Quantity: 3, UnitCost: 80 },
  ],
  supplyUsage: [
    {
      UsageID: 71,
      SupplyID: 1,
      UsageDate: '2026-11-28',
      QuantityUsed: 1,
      Reason: 'Used during client bookings',
    },
  ],
};

function computeEndTime(startIso: string, serviceIds: number[], services: ServiceRow[]): string {
  const start = new Date(startIso);
  const totalHours = serviceIds.reduce((sum, id) => {
    const svc = services.find((s) => s.ServiceID === id);
    return sum + (svc ? svc.DurationHours : 0);
  }, 0);
  const endMs = start.getTime() + totalHours * 60 * 60 * 1000;
  const endDate = new Date(endMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${endDate.getFullYear()}-${pad(endDate.getMonth() + 1)}-${pad(endDate.getDate())}T${pad(
    endDate.getHours()
  )}:${pad(endDate.getMinutes())}`;
}

function getServiceUnitPrice(svc: ServiceRow, withHairService: boolean): number {
  if (withHairService && svc.ServiceName.toLowerCase() !== 'removal') {
    return 300;
  }
  return svc.Price;
}

interface StoreContextValue extends StoreState {
  login: (password: string) => ActionResult;
  logout: () => void;
  addCustomer: (data: Omit<CustomerRow, 'CustomerID'>) => ActionResult;
  updateCustomer: (customer: CustomerRow) => ActionResult;
  deleteCustomer: (customerId: number) => ActionResult;
  addService: (data: Omit<ServiceRow, 'ServiceID'>) => ActionResult;
  updateService: (service: ServiceRow) => ActionResult;
  deleteService: (serviceId: number) => ActionResult;
  saveAppointment: (input: {
    AppointmentID?: number;
    CustomerID: number;
    ApptDateTime: string;
    BookingSource: BookingSource;
    WithHairService: boolean;
    DesignNote: string;
    DesignReceived: boolean;
    InspoImageUrl?: string;
    InspoFileName?: string;
    Status: AppointmentStatus;
    ServiceIDs: number[];
  }) => ActionResult;
  updateAppointmentStatus: (appointmentId: number, status: AppointmentStatus) => ActionResult;
  deleteAppointment: (appointmentId: number) => ActionResult;
  addPayment: (input: {
    AppointmentID: number;
    PaymentDate: string;
    Amount: number;
    Method: PaymentMethod;
  }) => ActionResult;
  addRefund: (input: {
    PaymentID: number;
    RefundDate: string;
    Amount: number;
    Method: PaymentMethod;
    Reason: string;
  }) => ActionResult;
  addSupply: (input: { SupplyName: string; Brand: string; ReorderLevel: number }) => ActionResult;
  toggleSupplyActive: (supplyId: number) => void;
  deleteSupply: (supplyId: number) => ActionResult;
  logPurchase: (input: {
    SupplierID: number;
    PurchaseDate: string;
    SupplyID: number;
    Quantity: number;
    UnitCost: number;
  }) => ActionResult;
  logSupplyUsage: (input: {
    SupplyID: number;
    UsageDate: string;
    QuantityUsed: number;
    Reason: string;
  }) => ActionResult;
  exportYearlyBackup: () => void;
  resetYearlyRecords: () => void;
  getAppointmentTotal: (appointmentId: number) => number;
  getAppointmentPaid: (appointmentId: number) => number;
  getPaymentRefunded: (paymentId: number) => number;
  lowStockSupplies: SupplyRow[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { showAlert } = useAlerts();

  const [state, setState] = useState<StoreState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as StoreState;
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const getAppointmentTotal = (appointmentId: number) =>
    state.appointmentServices
      .filter((item) => item.AppointmentID === appointmentId)
      .reduce((sum, item) => sum + item.UnitPrice, 0);

  const getAppointmentPaid = (appointmentId: number) =>
    state.payments
      .filter((p) => p.AppointmentID === appointmentId)
      .reduce((sum, p) => sum + p.Amount, 0);

  const getPaymentRefunded = (paymentId: number) =>
    state.refunds
      .filter((r) => r.PaymentID === paymentId)
      .reduce((sum, r) => sum + r.Amount, 0);

  const lowStockSupplies = useMemo(
    () => state.supplies.filter((s) => s.IsActive && s.Quantity <= s.ReorderLevel),
    [state.supplies]
  );

  const login = (password: string): ActionResult => {
    if (password !== 'claws2026') {
      const msg =
        'Access Denied (BR19): Incorrect password. Only Ms. Carlyn Faith Catane can access CuticleDocklet.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    setState((prev) => ({ ...prev, isAuthenticated: true }));
    showAlert('success', 'Welcome back, Ms. Carlyn Faith Catane (BR19).');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const addCustomer = (data: Omit<CustomerRow, 'CustomerID'>): ActionResult => {
    if (!data.FullName.trim() || !data.Address.trim()) {
      const msg = 'Validation Error (BR5): Customer FullName and Address are required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextId = Math.max(0, ...state.customers.map((c) => c.CustomerID)) + 1;
    const customer: CustomerRow = {
      ...data,
      CustomerID: nextId,
      FullName: data.FullName.trim(),
      Address: data.Address.trim(),
      ContactNo: data.ContactNo.trim(),
      Allergies: data.Allergies.trim() || 'None',
      Preferences: data.Preferences.trim(),
      SpecialRequests: data.SpecialRequests.trim(),
    };
    setState((prev) => ({ ...prev, customers: [...prev.customers, customer] }));
    showAlert('success', `Customer "${customer.FullName}" saved (BR5).`);
    return { ok: true };
  };

  const updateCustomer = (customer: CustomerRow): ActionResult => {
    if (!customer.FullName.trim() || !customer.Address.trim()) {
      const msg = 'Validation Error (BR5): Customer FullName and Address are required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const normalized: CustomerRow = {
      ...customer,
      FullName: customer.FullName.trim(),
      Address: customer.Address.trim(),
      Allergies: customer.Allergies.trim() || 'None',
    };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.CustomerID === normalized.CustomerID ? normalized : c
      ),
    }));
    showAlert('success', `Customer "${normalized.FullName}" updated.`);
    return { ok: true };
  };

  const addService = (data: Omit<ServiceRow, 'ServiceID'>): ActionResult => {
    const name = data.ServiceName.trim();
    if (!name) {
      const msg = 'Validation Error (BR1): ServiceName is required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    if (
      state.services.some((s) => s.ServiceName.toLowerCase() === name.toLowerCase())
    ) {
      const msg = `Validation Error (BR1): Service "${name}" already exists.`;
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    if (data.Price <= 0 || data.DurationHours <= 0) {
      const msg = 'Validation Error (BR2): Price and DurationHours must be greater than 0.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextId = Math.max(0, ...state.services.map((s) => s.ServiceID)) + 1;
    setState((prev) => ({
      ...prev,
      services: [...prev.services, { ...data, ServiceID: nextId, ServiceName: name }],
    }));
    showAlert('success', `Service "${name}" added.`);
    return { ok: true };
  };

  const updateService = (service: ServiceRow): ActionResult => {
    const name = service.ServiceName.trim();
    if (!name || service.Price <= 0 || service.DurationHours <= 0) {
      const msg = 'Validation Error (BR1/BR2): Valid name, Price > 0, and DurationHours > 0 required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    if (
      state.services.some(
        (s) => s.ServiceID !== service.ServiceID && s.ServiceName.toLowerCase() === name.toLowerCase()
      )
    ) {
      const msg = `Validation Error (BR1): Service "${name}" already exists.`;
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.ServiceID === service.ServiceID ? { ...service, ServiceName: name } : s
      ),
    }));
    showAlert('success', `Service "${name}" updated.`);
    return { ok: true };
  };

  const checkOverlap = (
    startIso: string,
    endIso: string,
    status: AppointmentStatus,
    ignoreId?: number
  ): string | null => {
    if (status === 'Cancelled' || status === 'No-show') return null;
    const PREP_MS = 30 * 60 * 1000;
    const newRangeStart = new Date(startIso).getTime() - PREP_MS;
    const newRangeEnd = new Date(endIso).getTime();

    for (const appt of state.appointments) {
      if (appt.AppointmentID === ignoreId) continue;
      if (appt.Status !== 'Booked' && appt.Status !== 'Completed') continue;
      const existingStart = new Date(appt.ApptDateTime).getTime() - PREP_MS;
      const existingEnd = new Date(appt.ApptEndTime).getTime();
      if (newRangeStart < existingEnd && newRangeEnd > existingStart) {
        const cust = state.customers.find((c) => c.CustomerID === appt.CustomerID);
        return `Schedule Conflict (BR8): Collides with ${
          cust?.FullName ?? 'existing booking'
        } or its 30-minute prep buffer.`;
      }
    }
    return null;
  };

  const saveAppointment: StoreContextValue['saveAppointment'] = (input) => {
    if (!input.CustomerID || !input.ApptDateTime) {
      const msg = 'Validation Error (BR6): Customer and Start Date/Time are required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    if (input.ServiceIDs.length === 0) {
      const msg = 'Validation Error (BR6): An appointment must include at least one service.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }

    const endIso = computeEndTime(input.ApptDateTime, input.ServiceIDs, state.services);
    const conflict = checkOverlap(input.ApptDateTime, endIso, input.Status, input.AppointmentID);
    if (conflict) {
      showAlert('error', conflict);
      return { ok: false, error: conflict };
    }

    const lineItems = input.ServiceIDs.map((sid) => {
      const svc = state.services.find((s) => s.ServiceID === sid)!;
      return {
        ServiceID: sid,
        UnitPrice: getServiceUnitPrice(svc, input.WithHairService),
      };
    });
    const newDue = lineItems.reduce((sum, li) => sum + li.UnitPrice, 0);

    if (input.AppointmentID) {
      const alreadyPaid = getAppointmentPaid(input.AppointmentID);
      if (alreadyPaid > newDue) {
        const msg =
          'Service Edit Blocked (BR12): Services total is lower than the amount already paid.';
        showAlert('error', msg);
        return { ok: false, error: msg };
      }
    }

    const apptId =
      input.AppointmentID ??
      Math.max(100, ...state.appointments.map((a) => a.AppointmentID)) + 1;

    const row: AppointmentRow = {
      AppointmentID: apptId,
      CustomerID: input.CustomerID,
      ApptDateTime: input.ApptDateTime,
      ApptEndTime: endIso,
      BookingSource: input.BookingSource,
      WithHairService: input.WithHairService,
      DesignNote: input.DesignNote.trim(),
      DesignReceived: Boolean(input.InspoImageUrl) || input.DesignReceived,
      InspoImageUrl: input.InspoImageUrl,
      InspoFileName: input.InspoFileName,
      Status: input.Status,
    };

    const newApptServices: AppointmentServiceRow[] = lineItems.map((li) => ({
      AppointmentID: apptId,
      ServiceID: li.ServiceID,
      UnitPrice: li.UnitPrice,
    }));

    setState((prev) => ({
      ...prev,
      appointments: input.AppointmentID
        ? prev.appointments.map((a) => (a.AppointmentID === apptId ? row : a))
        : [...prev.appointments, row],
      appointmentServices: [
        ...prev.appointmentServices.filter((as) => as.AppointmentID !== apptId),
        ...newApptServices,
      ],
    }));

    if (input.WithHairService) {
      showAlert('info', 'Hair Promo Applied (BR4): Nail rate set to ₱300.');
    }
    showAlert('success', `Appointment #${apptId} saved.`);
    return { ok: true };
  };

  const updateAppointmentStatus = (
    appointmentId: number,
    status: AppointmentStatus
  ): ActionResult => {
    const target = state.appointments.find((a) => a.AppointmentID === appointmentId);
    if (!target) return { ok: false, error: 'Appointment not found.' };

    const conflict = checkOverlap(
      target.ApptDateTime,
      target.ApptEndTime,
      status,
      appointmentId
    );
    if (conflict) {
      showAlert('error', conflict);
      return { ok: false, error: conflict };
    }

    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.AppointmentID === appointmentId ? { ...a, Status: status } : a
      ),
    }));
    showAlert('success', `Appointment #${appointmentId} marked ${status} (BR10).`);
    return { ok: true };
  };

  const addPayment: StoreContextValue['addPayment'] = (input) => {
    if (input.Amount <= 0 || Number.isNaN(input.Amount)) {
      const msg = 'Payment Error (BR11): Payment amount must be greater than 0.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const due = getAppointmentTotal(input.AppointmentID);
    const paid = getAppointmentPaid(input.AppointmentID);
    if (paid + input.Amount > due) {
      const msg = 'Payment Blocked (BR12): Total paid exceeds appointment total due.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextId = Math.max(300, ...state.payments.map((p) => p.PaymentID)) + 1;
    setState((prev) => ({
      ...prev,
      payments: [
        ...prev.payments,
        {
          PaymentID: nextId,
          AppointmentID: input.AppointmentID,
          PaymentDate: input.PaymentDate,
          Amount: input.Amount,
          Method: input.Method,
        },
      ],
    }));
    showAlert('success', `Payment ₱${input.Amount} (${input.Method}) recorded.`);
    return { ok: true };
  };

  const addRefund: StoreContextValue['addRefund'] = (input) => {
    if (input.Amount <= 0 || Number.isNaN(input.Amount)) {
      const msg = 'Refund Error (BR21): Refund amount must be greater than 0.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    if (!input.Reason.trim()) {
      const msg = 'Refund Error (BR21): Refund Reason is required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const parent = state.payments.find((p) => p.PaymentID === input.PaymentID);
    if (!parent) return { ok: false, error: 'Parent payment not found.' };
    const refunded = getPaymentRefunded(input.PaymentID);
    if (refunded + input.Amount > parent.Amount) {
      const msg = 'Refund Blocked (BR21): Refund total cannot exceed original payment.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextId = Math.max(10, ...state.refunds.map((r) => r.RefundID)) + 1;
    setState((prev) => ({
      ...prev,
      refunds: [
        ...prev.refunds,
        {
          RefundID: nextId,
          PaymentID: input.PaymentID,
          RefundDate: input.RefundDate,
          Amount: input.Amount,
          Method: input.Method,
          Reason: input.Reason.trim(),
        },
      ],
    }));
    showAlert('success', `Refund ₱${input.Amount} recorded against Payment #${input.PaymentID}.`);
    return { ok: true };
  };

  const addSupply: StoreContextValue['addSupply'] = (input) => {
    if (!input.SupplyName.trim() || input.ReorderLevel < 0) {
      const msg = 'Supply Error (BR13): SupplyName required and ReorderLevel >= 0.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextId = Math.max(0, ...state.supplies.map((s) => s.SupplyID)) + 1;
    setState((prev) => ({
      ...prev,
      supplies: [
        ...prev.supplies,
        {
          SupplyID: nextId,
          SupplyName: input.SupplyName.trim(),
          Brand: input.Brand.trim() || 'Generic',
          Quantity: 0,
          ReorderLevel: input.ReorderLevel,
          IsActive: true,
        },
      ],
    }));
    showAlert('success', `Supply "${input.SupplyName.trim()}" added.`);
    return { ok: true };
  };

  const toggleSupplyActive = (supplyId: number) => {
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies.map((s) =>
        s.SupplyID === supplyId ? { ...s, IsActive: !s.IsActive } : s
      ),
    }));
    showAlert('info', 'Supply active restock status updated (BR14).');
  };

  const logPurchase: StoreContextValue['logPurchase'] = (input) => {
    if (input.Quantity <= 0 || input.UnitCost <= 0) {
      const msg = 'Purchase Error (BR15/BR17): Quantity and UnitCost must be > 0.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextPurchaseId = Math.max(40, ...state.purchases.map((p) => p.PurchaseID)) + 1;
    setState((prev) => ({
      ...prev,
      purchases: [
        ...prev.purchases,
        {
          PurchaseID: nextPurchaseId,
          SupplierID: input.SupplierID,
          PurchaseDate: input.PurchaseDate,
        },
      ],
      purchaseItems: [
        ...prev.purchaseItems,
        {
          PurchaseID: nextPurchaseId,
          SupplyID: input.SupplyID,
          Quantity: input.Quantity,
          UnitCost: input.UnitCost,
        },
      ],
      supplies: prev.supplies.map((s) =>
        s.SupplyID === input.SupplyID ? { ...s, Quantity: s.Quantity + input.Quantity } : s
      ),
    }));
    showAlert(
      'success',
      `Purchase logged (BR15/BR17): +${input.Quantity} stock, expense ₱${
        input.Quantity * input.UnitCost
      }.`
    );
    return { ok: true };
  };

  const logSupplyUsage: StoreContextValue['logSupplyUsage'] = (input) => {
    if (input.QuantityUsed <= 0 || !input.Reason.trim()) {
      const msg = 'Usage Error (BR16): QuantityUsed > 0 and Reason are required.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const sup = state.supplies.find((s) => s.SupplyID === input.SupplyID);
    if (!sup) return { ok: false, error: 'Supply not found.' };
    if (input.QuantityUsed > sup.Quantity) {
      const msg = 'Stock Error (BR13/BR16): Insufficient stock on hand.';
      showAlert('error', msg);
      return { ok: false, error: msg };
    }
    const nextId = Math.max(70, ...state.supplyUsage.map((u) => u.UsageID)) + 1;
    setState((prev) => ({
      ...prev,
      supplyUsage: [
        ...prev.supplyUsage,
        {
          UsageID: nextId,
          SupplyID: input.SupplyID,
          UsageDate: input.UsageDate,
          QuantityUsed: input.QuantityUsed,
          Reason: input.Reason.trim(),
        },
      ],
      supplies: prev.supplies.map((s) =>
        s.SupplyID === input.SupplyID
          ? { ...s, Quantity: s.Quantity - input.QuantityUsed }
          : s
      ),
    }));
    showAlert('success', `Stock deducted (-${input.QuantityUsed} ${sup.SupplyName}) (BR16).`);
    return { ok: true };
  };

  const exportYearlyBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      studio: 'cLaws & Order Nail Studio',
      ...state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cuticledocklet-backup-${new Date().getFullYear()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showAlert('success', 'Yearly backup JSON exported (BR20).');
  };

  const deleteCustomer = (customerId: number): ActionResult => {
    const hasActiveOrUnpaid = state.appointments.some((a) => {
      if (a.CustomerID !== customerId) return false;
      if (a.Status === 'Booked') return true;
      return getAppointmentTotal(a.AppointmentID) > getAppointmentPaid(a.AppointmentID);
    });
    if (hasActiveOrUnpaid) {
      const msg = 'Cannot delete client with active Booked sets or unpaid balances.';
      showAlert('warning', msg);
      return { ok: false, error: msg };
    }
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.CustomerID !== customerId),
    }));
    showAlert('success', 'Client removed from directory.');
    return { ok: true };
  };

  const deleteService = (serviceId: number): ActionResult => {
    const usedInBooked = state.appointmentServices.some((as) => {
      if (as.ServiceID !== serviceId) return false;
      const appt = state.appointments.find((a) => a.AppointmentID === as.AppointmentID);
      return appt?.Status === 'Booked';
    });
    if (usedInBooked) {
      const msg = 'Cannot delete service: referenced by an active Booked appointment.';
      showAlert('warning', msg);
      return { ok: false, error: msg };
    }
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.ServiceID !== serviceId),
    }));
    showAlert('success', 'Service removed.');
    return { ok: true };
  };

  const deleteAppointment = (appointmentId: number): ActionResult => {
    const hasPayments = state.payments.some((p) => p.AppointmentID === appointmentId);
    if (hasPayments) {
      const msg = 'Cannot delete appointment with recorded payments (issue a refund per BR21).';
      showAlert('warning', msg);
      return { ok: false, error: msg };
    }
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.AppointmentID !== appointmentId),
      appointmentServices: prev.appointmentServices.filter(
        (as) => as.AppointmentID !== appointmentId
      ),
    }));
    showAlert('success', `Appointment #${appointmentId} deleted.`);
    return { ok: true };
  };

  const deleteSupply = (supplyId: number): ActionResult => {
    const supply = state.supplies.find((s) => s.SupplyID === supplyId);
    if (!supply) return { ok: false, error: 'Supply not found.' };
    if (supply.IsActive && supply.Quantity > 0) {
      const msg = 'Deactivate supply or use remaining stock before deleting (BR14).';
      showAlert('warning', msg);
      return { ok: false, error: msg };
    }
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies.filter((s) => s.SupplyID !== supplyId),
    }));
    showAlert('success', `${supply.SupplyName} deleted.`);
    return { ok: true };
  };

  const resetYearlyRecords = () => {
    setState((prev) => ({
      ...prev,
      appointments: [],
      appointmentServices: [],
      payments: [],
      refunds: [],
      purchases: [],
      purchaseItems: [],
      supplyUsage: [],
    }));
    showAlert(
      'info',
      'Yearly Reset Complete (BR20): Transactional records cleared; Customers, Services, Suppliers & Supplies preserved.'
    );
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        login,
        logout,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addService,
        updateService,
        deleteService,
        saveAppointment,
        updateAppointmentStatus,
        deleteAppointment,
        addPayment,
        addRefund,
        addSupply,
        toggleSupplyActive,
        deleteSupply,
        logPurchase,
        logSupplyUsage,
        exportYearlyBackup,
        resetYearlyRecords,
        getAppointmentTotal,
        getAppointmentPaid,
        getPaymentRefunded,
        lowStockSupplies,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
