# CuticleDocklet — Frontend ↔ Flask Integration Guide

## 1. System Boundary & Architecture

```text
React + TypeScript Frontend (Phone / Tablet / Laptop Browser)
        │
        │  HTTPS / JSON via centralized apiClient.ts
        ▼
Flask REST API (Owned by Groupmates)
        │
        ▼
PostgreSQL / Supabase (Owned by Groupmates — 11 tables, constraints & triggers)
```

### Non-Negotiable Rules
1. The frontend communicates **only** with the Flask REST API over HTTP/HTTPS JSON.
2. The frontend **never** connects directly to PostgreSQL or Supabase.
3. The frontend **never** stores database credentials or Supabase service-role keys.
4. All Business Rules (**BR1–BR21**) and PostgreSQL safeguards — including `ApptEndTime` calculation from `SERVICE.DurationHours` (BR6), booking-time `UnitPrice` snapshots (BR7), the 30-minute preparation interval exclusion constraint `no_overlap` (BR8), payment overpayment and service-edit triggers `trg_payment_total` / `trg_service_total` (BR12), refund cap trigger `trg_refund_total` (BR21), purchase/usage stock triggers `trg_purchase_stock` / `trg_usage_stock` (BR13–BR16), BR17 actual purchase cost expenses, BR18 `Earnings = Sales − Refunds − Expenses`, BR19 owner-only access, and BR20 yearly export/cleanup — are **authoritatively enforced by the Flask backend and PostgreSQL database**. Frontend validation exists purely for responsive user experience.

---

## 2. Environment Variables (Browser vs. Dev-Server Separation)

Vite strictly separates variables bundled into browser JavaScript from variables read only by Node.js in `vite.config.ts`.

### A. Browser-Exposed Frontend Variables (`VITE_` prefix)
Variables starting with `VITE_` are injected into client-side code (`import.meta.env`). Only safe, non-secret frontend settings belong here.

| Variable | Allowed Values | Purpose |
| :--- | :--- | :--- |
| `VITE_DATA_SOURCE` | `mock` \| `api` | Switches repositories between local sample/mock data (`mock`) and real Flask HTTP requests (`api`). |
| `VITE_API_BASE_URL` | e.g., `/api` or `https://api.studio.example/api` | Base URL prepended to all endpoint paths. **Must include `/api` and have no trailing slash.** |

### B. Development-Server-Only Configuration (NO `VITE_` prefix)
Variables **without** a `VITE_` prefix are **never** exposed to browser JavaScript. They are read strictly in Node.js inside `vite.config.ts` via Vite's `loadEnv(mode, process.cwd(), '')`.

| Variable | Example Value | Purpose |
| :--- | :--- | :--- |
| `DEV_API_PROXY_TARGET` | `http://127.0.0.1:5000` | Tells Vite's local dev server where to forward `/api/*` requests during local development so the browser avoids CORS errors. Never shipped in production builds. |

### `.env.example` Template (Committed to Git)
```env
# --- Browser-exposed frontend configuration (safe, non-secret) ---
VITE_DATA_SOURCE=mock
VITE_API_BASE_URL=/api

# --- Local Vite dev-server configuration ONLY (Node.js only, never bundled to browser) ---
DEV_API_PROXY_TARGET=http://127.0.0.1:5000
```

### `.env.local` (Gitignored — Local Developer Overrides)
- Each developer copies `.env.example` → `.env.local`.
- During Phases 3–8 (independent frontend development), keep `VITE_DATA_SOURCE=mock`.
- During Phase 9 (testing against local Flask on port `5000`), switch `.env.local` to:
  ```env
  VITE_DATA_SOURCE=api
  VITE_API_BASE_URL=/api
  DEV_API_PROXY_TARGET=http://127.0.0.1:5000
  ```

---

## 3. URL Construction & Proxy Flow

Every repository calls `apiClient` using a **relative resource path** (never repeating `/api`):

```ts
// Example inside src/services/repositories/appointmentsApi.ts
apiClient.get('/appointments', { start_date: '2026-12-01', end_date: '2026-12-31' });
```

How the final URL resolves:
1. **Local Development (Vite Dev Proxy):**
   - `VITE_API_BASE_URL=/api` + path `/appointments` → Browser requests `http://localhost:5173/api/appointments`.
   - `vite.config.ts` forwards `/api/*` in Node.js to `${DEV_API_PROXY_TARGET}/api/appointments` (`http://127.0.0.1:5000/api/appointments`).
   - Because the browser only talks to `localhost:5173`, local integration avoids CORS friction.
2. **Hosted / Cross-Origin Deployment:**
   - `VITE_API_BASE_URL=https://api.clawsandorder.example/api` + path `/appointments` → Browser requests `https://api.clawsandorder.example/api/appointments`.
   - Backend groupmates configure `Flask-CORS` to explicitly allow the deployed frontend origin over HTTPS.

---

## 4. Mock Mode vs. Real API Mode (Zero UI Rewrites)

Every domain module interacts only with a typed repository interface (e.g., `appointmentsRepository`, `customersRepository`, `suppliesRepository`).

- `src/services/repositories/index.ts` checks `VITE_DATA_SOURCE`:
  - `mock` → uses `src/mocks/repositories/*` (in-memory sample data aligned to BR1–BR21 + simulated async latency so the frontend can be developed and tested without a working backend).
  - `api` → uses `src/services/repositories/*` (real Flask HTTP calls via `apiClient.ts`, mapping Flask's finalized JSON contract fields to TypeScript `camelCase` models in one adapter per module).
- **Visual Honesty & Sample Data Notice:** While `VITE_DATA_SOURCE=mock`, the application displays a clear **"Mock Data Mode"** indicator so sample records are never mistaken for live studio data. Per Appendix C of the research paper, only sample data is used for this class project.

---

## 5. Centralized Error Handling

All HTTP errors pass through `apiClient.ts` and are normalized into one consistent `ApiError` structure:

```ts
export interface ApiError {
  status: number;                        // HTTP status code (0 for network/offline failure)
  code: string;                          // Machine-readable error code (e.g., "SCHEDULE_CONFLICT", "VALIDATION_ERROR")
  message: string;                       // Safe user-facing summary
  fieldErrors?: Record<string, string[]>; // Optional per-field validation messages for forms
}
```

- Database trigger and constraint rejections surfaced by Flask (such as BR8 `no_overlap` conflicts, BR12 overpayment or service-total-below-paid rejections, BR16 insufficient stock, and BR21 refund-exceeds-payment errors) are displayed clearly to the owner without losing form input.
- Every view implements standardized **Loading**, **Empty**, **Success**, and **Error** states (with retry actions on recoverable fetch errors).

---

## 6. Lightweight Data Synchronization (No Custom Caching Library)

CuticleDocklet avoids complex custom caching stores and uses two simple, predictable mechanisms:

1. **Fresh Fetch on Navigation:** Entering a dashboard fetches current records from the active repository (mock or Flask), matching the paper's central-database model across phone, tablet, and laptop browsers.
2. **Minimal Cross-Module Refresh Notifier (`src/services/refreshBus.ts`):** A tiny (~25-line) pub/sub helper that notifies currently mounted views to re-fetch only when a mutation changes shared data:

| Successful Mutation | Modules Notified to Refresh (If Currently Mounted) |
| :--- | :--- |
| Create / edit / update status of an **Appointment** (`Booked`, `Completed`, `Cancelled`, `No-show`) | Bookings, Home Summary *(Operational Alerts & Pending Tasks)*, Clients *(open profile)* |
| Create / edit a **Customer (`CUSTOMER`)** | Clients, Home Summary |
| Create / edit a **Service** *(or availability toggle/delete, only if backend confirms)* | Services *(Bookings fetches current services when opening the booking form)* |
| Record a **Payment (`Cash` / `GCash`)** or **Refund** | Payments & Refunds, Bookings *(updated balance & provisional `payment_status`)*, Home Summary, Clients *(open profile)* |
| Create / edit / toggle `IsActive` on a **Supply**, or create / edit a **Supplier** | Supplies, Home Summary *(active low-stock Operational Alerts)* |
| Record a **Supply Purchase** or **Supply Usage** | Supplies *(updated quantities & histories)*, Home Summary *(active low-stock Operational Alerts)* |

> **Reports** always queries fresh backend data on load and whenever the period/date filter changes—no background synchronization needed.

---

## 7. Deferred Backend-Owned Areas (Auth & BR20)

- **Owner Authentication (BR19):** During Phases 3–8, `src/features/auth/` exposes only a **neutral authentication boundary** (`AuthContext` interface + login UI view) with **zero JWT logic and zero session-cookie logic**. Once backend groupmates confirm Flask's exact single authentication mechanism, only that confirmed mechanism will be wired.
- **Yearly Record Refresh & Backup (BR20):** Backup export generation, database maintenance, and yearly deletion of transactional tables (`APPOINTMENT`, `APPOINTMENT_SERVICE`, `PAYMENT`, `REFUND`, `PURCHASE`, `PURCHASE_ITEM`, `SUPPLY_USAGE`) while retaining `CUSTOMER`, `SERVICE`, `SUPPLIER`, and `SUPPLY` remain strictly backend/database responsibilities. The Settings view stays **informational only** until the backend team confirms the actual BR20 server workflow.

---

## 8. Phase 9 Cutover Checklist (Connecting to Flask)

1. Review `docs/API_CONTRACTS.md` with backend groupmates and promote confirmed endpoints from `[PROPOSED]` to `[CONFIRMED]`.
2. Confirm exact Flask behavior for **BR4** (which nail services qualify for the ₱300 hair-service price, and whether Flask auto-computes `UnitPrice` or accepts explicit per-service `UnitPrice`).
3. Confirm permitted **BR21** refund method values (reconciling Table 3's `CHECK IN ('Cash', 'GCash')` with BR21 prose).
4. Confirm whether any provisional API fields (`transaction_status`, `payment_status`, `refund_status`, derived `recent_activity`, or service `is_active` / `DELETE /services/:id`) are exposed by Flask; omit or adapt any unsupported provisional fields in the frontend.
5. Confirm Flask's single authentication mechanism (BR19) and wire `src/features/auth/` + `src/services/apiClient.ts`.
6. Align each repository adapter in `src/services/repositories/` to Flask's finalized JSON response keys.
7. Set `VITE_DATA_SOURCE=api` in `.env.local` and run Flask + Vite together.
8. Verify every CRUD flow, PostgreSQL constraint/trigger error handling (BR6–BR21), empty/loading/error states, and responsive layouts (`360px`–`1440px`) against live PostgreSQL data via Flask.
