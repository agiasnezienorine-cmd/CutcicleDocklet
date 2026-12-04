import type {
  AppointmentRow,
  AppointmentServiceRow,
  AppointmentStatus,
  BookingSource,
  CustomerRow,
  PaymentMethod,
  PaymentRow,
  PurchaseItemRow,
  PurchaseRow,
  RefundRow,
  ServiceRow,
  SupplierRow,
  SupplyRow,
  SupplyUsageRow,
} from '../../context/StoreContext';

const dataSourceEnv = import.meta.env.VITE_DATA_SOURCE;
export const USE_MOCK =
  dataSourceEnv === 'api'
    ? false
    : dataSourceEnv === 'mock'
      ? true
      : import.meta.env.VITE_USE_MOCK !== 'false';
export const API_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:5000'
).replace(/\/+$/, '');

let csrfTokenMemory: string | null = null;

export function setCsrfToken(token: string | null | undefined): void {
  if (token) {
    csrfTokenMemory = token;
  }
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${encodeURIComponent(name)}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

export function getCsrfToken(): string | null {
  return csrfTokenMemory ?? getCookie('csrf_token');
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export async function flaskFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (MUTATING_METHODS.has(method)) {
    const token = getCsrfToken();
    if (token && !headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', token);
    }
  }

  const normalizedPath =
    API_URL.endsWith('/api') && path.startsWith('/api/')
      ? path.slice(4)
      : path.startsWith('/')
        ? path
        : `/${path}`;
  const url = path.startsWith('http') ? path : `${API_URL}${normalizedPath}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error('Unable to connect. Check your internet connection and try again.');
  }

  const headerToken = response.headers.get('X-CSRF-Token');
  if (headerToken) {
    setCsrfToken(headerToken);
  }

  let data: Record<string, unknown> | null = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }

  if (data && typeof data.csrf_token === 'string') {
    setCsrfToken(data.csrf_token);
  }

  if (!response.ok) {
    const nestedErr =
      data && typeof data.error === 'object' && data.error !== null
        ? (data.error as Record<string, unknown>)
        : null;
    const rawMsg =
      (nestedErr && typeof nestedErr.message === 'string' && nestedErr.message) ||
      (data && typeof data.error === 'string' && data.error) ||
      (data && typeof data.message === 'string' && data.message) ||
      '';
    if (response.status === 401 && !rawMsg) {
      throw new Error('Your session has expired. Please sign in again.');
    }
    throw new Error(rawMsg || 'Unable to complete this request. Please try again.');
  }

  return (data ?? {}) as T;
}

// --- Type & Timestamp Mappers (Flask lowercase + string decimals -> PascalCase StoreContext) ---

export function toNum(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function toDateTimeLocal(value: unknown): string {
  if (!value) return '';
  const raw = String(value).trim();
  // Normalize "YYYY-MM-DD HH:mm:ss" or "YYYY-MM-DDTHH:mm:ss+08:00" -> "YYYY-MM-DDTHH:mm"
  const normalized = raw.includes(' ') && !raw.includes('T') ? raw.replace(' ', 'T') : raw;
  return normalized.slice(0, 16);
}

export function toDateOnly(value: unknown): string {
  if (!value) return '';
  return String(value).trim().slice(0, 10);
}

type RawRecord = Record<string, unknown>;

export function mapCustomer(raw: RawRecord): CustomerRow {
  return {
    CustomerID: toNum(raw.customerid ?? raw.CustomerID),
    FullName: String(raw.fullname ?? raw.FullName ?? ''),
    Address: String(raw.address ?? raw.Address ?? ''),
    ContactNo: String(raw.contactno ?? raw.ContactNo ?? ''),
    Allergies: String(raw.allergies ?? raw.Allergies ?? 'None') || 'None',
    Preferences: String(raw.preferences ?? raw.Preferences ?? ''),
    SpecialRequests: String(raw.specialrequests ?? raw.SpecialRequests ?? ''),
  };
}

export function mapService(raw: RawRecord): ServiceRow {
  return {
    ServiceID: toNum(raw.serviceid ?? raw.ServiceID),
    ServiceName: String(raw.servicename ?? raw.ServiceName ?? ''),
    Price: toNum(raw.price ?? raw.Price),
    DurationHours: toNum(raw.durationhours ?? raw.DurationHours),
  };
}

export function mapAppointment(raw: RawRecord): {
  appointment: AppointmentRow;
  items: AppointmentServiceRow[];
} {
  const apptId = toNum(raw.appointmentid ?? raw.AppointmentID);
  const appointment: AppointmentRow = {
    AppointmentID: apptId,
    CustomerID: toNum(raw.customerid ?? raw.CustomerID),
    ApptDateTime: toDateTimeLocal(raw.apptdatetime ?? raw.ApptDateTime),
    ApptEndTime: toDateTimeLocal(raw.apptendtime ?? raw.ApptEndTime),
    BookingSource: String(raw.bookingsource ?? raw.BookingSource ?? 'Instagram') as BookingSource,
    WithHairService: Boolean(raw.withhairservice ?? raw.WithHairService ?? false),
    DesignNote: String(raw.designnote ?? raw.DesignNote ?? ''),
    DesignReceived: Boolean(raw.designreceived ?? raw.DesignReceived ?? false),
    Status: String(raw.status ?? raw.Status ?? 'Booked') as AppointmentStatus,
  };

  const rawServices = (raw.services ?? raw.appointment_services ?? []) as RawRecord[];
  const items: AppointmentServiceRow[] = Array.isArray(rawServices)
    ? rawServices.map((s) => ({
        AppointmentID: toNum(s.appointmentid ?? s.AppointmentID, apptId),
        ServiceID: toNum(s.serviceid ?? s.ServiceID),
        UnitPrice: toNum(s.unitprice ?? s.UnitPrice ?? s.price),
      }))
    : [];

  return { appointment, items };
}

export function mapPayment(raw: RawRecord): PaymentRow {
  return {
    PaymentID: toNum(raw.paymentid ?? raw.PaymentID),
    AppointmentID: toNum(raw.appointmentid ?? raw.AppointmentID),
    PaymentDate: toDateOnly(raw.paymentdate ?? raw.PaymentDate),
    Amount: toNum(raw.amount ?? raw.Amount),
    Method: String(raw.method ?? raw.Method ?? 'Cash') as PaymentMethod,
  };
}

export function mapRefund(raw: RawRecord): RefundRow {
  return {
    RefundID: toNum(raw.refundid ?? raw.RefundID),
    PaymentID: toNum(raw.paymentid ?? raw.PaymentID),
    RefundDate: toDateOnly(raw.refunddate ?? raw.RefundDate),
    Amount: toNum(raw.amount ?? raw.Amount),
    Method: String(raw.method ?? raw.Method ?? 'Cash') as PaymentMethod,
    Reason: String(raw.reason ?? raw.Reason ?? ''),
  };
}

export function mapSupplier(raw: RawRecord): SupplierRow {
  return {
    SupplierID: toNum(raw.supplierid ?? raw.SupplierID),
    SupplierName: String(raw.suppliername ?? raw.SupplierName ?? ''),
    Platform: String(raw.platform ?? raw.Platform ?? 'Shopee'),
  };
}

export function mapSupply(raw: RawRecord): SupplyRow {
  return {
    SupplyID: toNum(raw.supplyid ?? raw.SupplyID),
    SupplyName: String(raw.supplyname ?? raw.SupplyName ?? ''),
    Brand: String(raw.brand ?? raw.Brand ?? ''),
    Quantity: toNum(raw.quantity ?? raw.Quantity),
    ReorderLevel: toNum(raw.reorderlevel ?? raw.ReorderLevel, 1),
    IsActive: Boolean(raw.isactive ?? raw.IsActive ?? true),
  };
}

export function mapPurchase(raw: RawRecord): {
  purchase: PurchaseRow;
  items: PurchaseItemRow[];
} {
  const purchaseId = toNum(raw.purchaseid ?? raw.PurchaseID);
  const purchase: PurchaseRow = {
    PurchaseID: purchaseId,
    SupplierID: toNum(raw.supplierid ?? raw.SupplierID),
    PurchaseDate: toDateOnly(raw.purchasedate ?? raw.PurchaseDate),
  };

  const rawItems = (raw.items ?? raw.purchase_items ?? []) as RawRecord[];
  const items: PurchaseItemRow[] = Array.isArray(rawItems)
    ? rawItems.map((it) => ({
        PurchaseID: toNum(it.purchaseid ?? it.PurchaseID, purchaseId),
        SupplyID: toNum(it.supplyid ?? it.SupplyID),
        Quantity: toNum(it.quantity ?? it.Quantity),
        UnitCost: toNum(it.unitcost ?? it.UnitCost),
      }))
    : [];

  return { purchase, items };
}

export function mapSupplyUsage(raw: RawRecord): SupplyUsageRow {
  return {
    UsageID: toNum(raw.usageid ?? raw.UsageID),
    SupplyID: toNum(raw.supplyid ?? raw.SupplyID),
    UsageDate: toDateOnly(raw.usagedate ?? raw.UsageDate),
    QuantityUsed: toNum(raw.quantityused ?? raw.QuantityUsed),
    Reason: String(raw.reason ?? raw.Reason ?? ''),
  };
}

export interface RevenuePoint {
  label: string;
  value: number;
}

export function mapRevenueSeries(raw: unknown): RevenuePoint[] {
  if (!raw || typeof raw !== 'object') return [];
  const obj = raw as RawRecord;
  const rows = (obj.series ?? obj.bars ?? obj.data ?? obj.days ?? (Array.isArray(raw) ? raw : [])) as RawRecord[];
  if (!Array.isArray(rows)) return [];
  return rows.map((r) => ({
    label: String(r.label ?? r.date ?? r.day ?? ''),
    value: toNum(r.value ?? r.total ?? r.amount ?? r.sales),
  }));
}
