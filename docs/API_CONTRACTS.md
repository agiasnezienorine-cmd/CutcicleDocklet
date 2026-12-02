# CuticleDocklet — Proposed Frontend ↔ Flask API Contracts

> **CRITICAL DISCLAIMER — READ BEFORE IMPLEMENTATION**
> 1. **Every endpoint, path, request payload, response property, and unconfirmed behavior in this document is `[PROPOSED — PENDING BACKEND CONFIRMATION]`.**
> 2. **Proposed API fields are NOT confirmed Flask JSON keys:** All JSON request and response property names documented below are proposed API contract fields only. The backend team owns how Flask maps its JSON API to the finalized PostgreSQL database schema.
> 3. **Authoritative Reference:** Business rules and physical table references below were verified directly against the latest complete version of the research paper (*CuticleDocklet: A Booking, Sales and Supply Management System for cLaws & Order Nail Studio*, Table 1 BR1–BR21, Table 3 Physical Design, and Enforcement of Multi-Row Rules).
> 4. **Database Ownership Boundary:** The frontend team does **not** have access to backend code yet and will **never** modify SQL schemas, constraints, triggers, or backend routes. Any field not present in Table 3 of the paper is explicitly marked `[PROVISIONAL / COMPUTED — NOT IN PHYSICAL SCHEMA — PENDING BACKEND CONFIRMATION]`.

---

## 1. URL Construction Convention (Single Source of Truth)

To eliminate `/api/api/...` duplication bugs:
- **`VITE_API_BASE_URL`** ALWAYS contains the `/api` prefix and **no trailing slash**.
- **Every endpoint path in this document** is a resource path **relative to `VITE_API_BASE_URL`**, starting with `/` and **never repeating `/api`**.
- `apiClient.ts` constructs every request URL as:
  ```text
  finalUrl = stripTrailingSlash(VITE_API_BASE_URL) + ensureLeadingSlash(endpointPath)
  ```

### Concrete URL Examples
| Environment | `VITE_API_BASE_URL` | Endpoint Path | Final Browser Request URL | Upstream Flask URL |
| :--- | :--- | :--- | :--- | :--- |
| Local dev (with Vite proxy) | `/api` | `/appointments` | `/api/appointments` (on `localhost:5173`) | `http://127.0.0.1:5000/api/appointments` |
| Direct / Deployed Flask | `https://api.studio.example/api` | `/appointments` | `https://api.studio.example/api/appointments` | `https://api.studio.example/api/appointments` |

---

## 2. Verified Research Paper Summary (BR1–BR21) & Physical Schema Reference

The 11 PostgreSQL tables below are documented from Table 3 of the research paper strictly as a **read-only reference** for frontend validation and data mapping (database owned by groupmates):

| Frontend Module | Paper Tables (Read-Only Reference) | Verified Physical Columns & Constraints (Table 3 + Triggers) |
| :--- | :--- | :--- |
| **Clients** | `CUSTOMER` | `CustomerID` (PK), `FullName` (`VARCHAR(60) NOT NULL`), `Address` (`VARCHAR(100) NOT NULL`), `ContactNo` (`VARCHAR(15)` optional), `Allergies` (`TEXT NOT NULL DEFAULT 'None'`), `Preferences` (`TEXT`), `SpecialRequests` (`TEXT`). *(No `email` column.)* |
| **Services** | `SERVICE` | `ServiceID` (PK), `ServiceName` (`VARCHAR(40) NOT NULL UNIQUE`), `Price` (`NUMERIC(8,2) NOT NULL CHECK > 0`), `DurationHours` (`NUMERIC(3,1) NOT NULL CHECK > 0`). *(No `IsActive` or `category` column in current physical schema.)* |
| **Bookings** | `APPOINTMENT`, `APPOINTMENT_SERVICE` | `APPOINTMENT`: `AppointmentID` (PK), `CustomerID` (FK), `ApptDateTime` (`TIMESTAMP NOT NULL`), `ApptEndTime` (`TIMESTAMP NOT NULL CHECK > ApptDateTime`), `BookingSource` (`'Instagram'`, `'Social Media'`, `'In Person'`), `WithHairService` (`BOOLEAN DEFAULT FALSE`), `DesignNote` (`TEXT`), `DesignReceived` (`BOOLEAN DEFAULT FALSE`), `Status` (`'Booked'`, `'Completed'`, `'Cancelled'`, `'No-show'`, default `'Booked'`).<br>`APPOINTMENT_SERVICE`: composite PK `(AppointmentID, ServiceID)`, `UnitPrice` (`NUMERIC(8,2) CHECK > 0`).<br>Enforcement: `no_overlap` GiST exclusion (`tsrange(apptdatetime - interval '30 minutes', apptendtime)`) where `Status IN ('Booked', 'Completed')`; deferred trigger `trg_service_total`. |
| **Payments & Refunds** | `PAYMENT`, `REFUND` | `PAYMENT`: `PaymentID` (PK), `AppointmentID` (FK), `PaymentDate` (`DATE DEFAULT CURRENT_DATE`), `Amount` (`NUMERIC(8,2) CHECK > 0`), `Method` (`'Cash'`, `'GCash'`). Trigger `trg_payment_total` enforces `SUM(Amount) <= SUM(APPOINTMENT_SERVICE.UnitPrice)`.<br>`REFUND`: `RefundID` (PK), `PaymentID` (FK), `RefundDate` (`DATE DEFAULT CURRENT_DATE`), `Amount` (`NUMERIC(8,2) CHECK > 0`), `Method` (`VARCHAR(10) CHECK IN ('Cash', 'GCash')` in Table 3 — see BR21 note below), `Reason` (`TEXT NOT NULL`). Trigger `trg_refund_total` enforces `SUM(Refund.Amount) <= Payment.Amount`. |
| **Supplies** | `SUPPLY`, `SUPPLIER`, `PURCHASE`, `PURCHASE_ITEM`, `SUPPLY_USAGE` | `SUPPLY`: `SupplyID` (PK), `SupplyName` (`VARCHAR(80) NOT NULL`), `Brand` (`VARCHAR(40)` optional), `Quantity` (`INTEGER DEFAULT 0 CHECK >= 0`), `ReorderLevel` (`INTEGER DEFAULT 1 CHECK >= 0`), `IsActive` (`BOOLEAN DEFAULT TRUE`).<br>`SUPPLIER`: `SupplierID` (PK), `SupplierName` (`VARCHAR(80) NOT NULL`), `Platform` (`VARCHAR(30) DEFAULT 'Shopee'`).<br>`PURCHASE`: `PurchaseID` (PK), `SupplierID` (FK), `PurchaseDate` (`DATE DEFAULT CURRENT_DATE`).<br>`PURCHASE_ITEM`: composite PK `(PurchaseID, SupplyID)`, `Quantity` (`INTEGER CHECK > 0`), `UnitCost` (`NUMERIC(8,2) CHECK > 0`). Trigger `trg_purchase_stock` adjusts stock on INSERT/UPDATE/DELETE (skips DELETE if `app.yearly_cleanup = 'on'`).<br>`SUPPLY_USAGE`: `UsageID` (PK), `SupplyID` (FK), `UsageDate` (`DATE DEFAULT CURRENT_DATE`), `QuantityUsed` (`INTEGER CHECK > 0`), `Reason` (`TEXT NOT NULL`). Trigger `trg_usage_stock` rejects deductions exceeding `Quantity`. |
| **Home & Reports** | Aggregations across existing tables | No `ACTIVITY`, `AUDIT_LOG`, `REMINDER`, or `NOTIFICATION` table exists in the paper. |

---

## 3. Global Conventions & Confirmed vs. Provisional Fields

- **Format:** `Content-Type: application/json`
- **Currency:** Philippine Peso (`PHP` / `₱`), stored as PostgreSQL `NUMERIC(8,2)`. **Backend calculations are authoritative.**
- **Dates & Timestamps:**
  - `APPOINTMENT` uses timestamps (`YYYY-MM-DDTHH:mm:ss` — *exact timezone convention pending backend confirmation*).
  - `PAYMENT`, `REFUND`, `PURCHASE`, and `SUPPLY_USAGE` use calendar dates (`YYYY-MM-DD`, matching `DATE` in Table 3).
- **Standard Error Response Envelope (Proposed):**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Human-readable error summary.",
      "details": {
        "field_name": ["Specific field validation error"]
      }
    }
  }
  ```
- **Common HTTP Status Codes:** `200`, `201`, `204` (success); `400` / `422` (validation or trigger rejection such as overpayment, insufficient stock, or service total below amount paid); `401` (unauthenticated); `403` (forbidden); `404` (not found); `409` (`no_overlap` 30-minute interval conflict or duplicate unique value); `500` (server error).

### Confirmed Paper Requirements vs. Provisional Payment/Refund API Fields

| Category | Status | Details |
| :--- | :--- | :--- |
| **Confirmed by Research Paper** | **Authoritative** | - `PAYMENT.Method` is strictly `'Cash'` or `'GCash'` (BR11, Table 3).<br>- Multiple payments per appointment are allowed, but cumulative payments cannot exceed the sum of `APPOINTMENT_SERVICE.UnitPrice` (BR12, `trg_payment_total`).<br>- Refunds do **not** reduce total paid; refunds are subtracted only in the earnings report (BR12 SQL note, BR18).<br>- `REFUND` links to `PAYMENT` with `RefundDate`, `Amount > 0`, `Method`, and required `Reason`; cumulative refunds cannot exceed the original payment (BR21, `trg_refund_total`).<br>- Free redos are **not** stored (BR21).<br>- *BR21 vs. Table 3 Note on Refund Method:* BR21 prose states a refund has a method without specifying allowed values, whereas Table 3 includes `CHECK IN ('Cash', 'GCash')`. Confirm final permitted refund methods with backend rather than assuming BR11 automatically dictates BR21. |
| **Provisional API Proposals** *(NOT columns in Table 3 — Pending Backend Confirmation)* | **Provisional** | - `transaction_status` (on `PAYMENT` API response — e.g., `pending`, `completed`, `failed`, `voided`)<br>- `payment_status` (computed/presentation field on `APPOINTMENT` — e.g., `unpaid`, `partially_paid`, `paid`, `partially_refunded`, `refunded`)<br>- `refund_status` (on `REFUND` API response — e.g., `pending`, `processed`, `rejected`)<br>Neither the frontend nor the database is forced to adopt any provisional field unless confirmed by the backend team. |

---

## Module 0: Owner Authentication Boundary (BR19 — Neutral Placeholder)

> **BR19:** Only the studio owner may add, edit, or delete records and view income.
> **Authentication Mechanism:** `PENDING BACKEND CONFIRMATION`. Do **not** implement JWT or session-cookie transport logic until Flask confirms its exact mechanism.

### 0.1 Sign In `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `POST /auth/login`
- **Purpose:** Authenticate the sole studio owner.
- **Auth Required:** No
- **Request Body:** `{ "username": "string", "password": "string" }` *(exact login credential fields pending backend confirmation)*
- **Response (`200 OK`):** `{ "user": { "id": "owner", "name": "Studio Owner" } }`
- **Errors:** `400`, `401`

### 0.2 Current Authenticated Owner `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /auth/me`
- **Purpose:** Verify active owner authentication on page load.
- **Auth Required:** Yes *(mechanism pending backend confirmation)*
- **Response (`200 OK`):** `{ "user": { "id": "owner", "name": "Studio Owner" } }`
- **Errors:** `401`

### 0.3 Sign Out `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `POST /auth/logout`
- **Purpose:** End the active owner session.
- **Auth Required:** Yes *(mechanism pending backend confirmation)*
- **Response (`200 OK` or `204 No Content`):** `{ "message": "Signed out" }`
- **Errors:** `401`

---

## Module 1: Home Dashboard (Corkboard)
*Paper Tables: Read-only aggregations across `APPOINTMENT`, `CUSTOMER`, `PAYMENT`, `REFUND`, `SUPPLY`, and `PURCHASE`.*

### 1.1 Studio Dashboard Summary `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /dashboard/summary`
- **Purpose:** Load Home corkboard KPIs, today's & upcoming appointments, outstanding balances, internal **Operational Alerts** (active low-stock supplies per BR14), internal **Pending Tasks** (appointments awaiting design `design_received = false` or unpaid balances), and—only if supported by backend—derived recent activity.
- **Auth Required:** Owner-only (BR19; mechanism pending backend confirmation)
- **Query Parameters:** `date` (optional `YYYY-MM-DD`, defaults to current date)
- **Response (`200 OK` — all summary/alert/task properties are `[COMPUTED / PRESENTATION — PENDING BACKEND CONFIRMATION]`):**
  ```json
  {
    "kpis": {
      "total_customers": 24,
      "daily_sales": 850.00,
      "monthly_sales": 7350.00,
      "outstanding_balance_total": 350.00,
      "appointments_today_count": 2,
      "low_stock_supplies_count": 3
    },
    "today_appointments": [
      {
        "id": 101,
        "customer_id": 12,
        "customer_name": "Mia Santos",
        "appt_datetime": "2026-12-01T10:00:00",
        "appt_end_time": "2026-12-01T13:00:00",
        "status": "Booked",
        "with_hair_service": false,
        "design_received": false,
        "service_names": ["Softgel Extensions", "Removal"],
        "service_total": 500.00,
        "amount_paid": 150.00,
        "balance_due": 350.00,
        "payment_status": "partially_paid"
      }
    ],
    "upcoming_appointments": [],
    "operational_alerts": [
      {
        "type": "low_stock",
        "supply_id": 1,
        "supply_name": "Born Pretty 3-in-1 Nail Prep",
        "brand": "Born Pretty",
        "quantity": 1,
        "reorder_level": 2
      }
    ],
    "pending_tasks": [
      {
        "type": "design_not_received",
        "appointment_id": 101,
        "customer_name": "Mia Santos",
        "appt_datetime": "2026-12-01T10:00:00"
      }
    ],
    "recent_activity": [
      {
        "id": "derived_pay_301",
        "source_entity": "PAYMENT",
        "summary": "GCash payment of ₱150.00 recorded for Mia Santos",
        "occurred_on": "2026-12-01"
      }
    ]
  }
  ```
- **Errors:** `401`, `500`

### 1.2 Home Dashboard Scope Safeguards
- **Operational Alerts & Pending Tasks Only:** All alerts and pending tasks are strictly internal indicators for the studio owner derived from existing business records. Automatic customer reminders, SMS, email notifications, and external notification systems are **excluded**.
- **No Unapproved Entities:** Do **not** assume a `REMINDER`, `NOTIFICATION`, `ACTIVITY`, or audit-log table exists. `recent_activity` is displayed **only** if the backend derives it from existing business records (`APPOINTMENT`, `PAYMENT`, `REFUND`, `PURCHASE`, `SUPPLY_USAGE`); otherwise the frontend omits it.

---

## Module 2: Bookings Dashboard (Calendar & Appointments)
*Paper Tables: `APPOINTMENT`, `APPOINTMENT_SERVICE`, `CUSTOMER`, `SERVICE`.*

> **Verified Appointment Rules (BR4, BR6, BR7, BR8, BR9, BR10, BR12):**
> - **Target UX Goal:** Owner can record a booking in **under one minute**.
> - **Minimum Services (BR6):** Every appointment must include **at least one service** (`service_ids.length >= 1`). Frontend validates this for UX; backend independently enforces it. Because `APPOINTMENT_SERVICE` has composite PK `(AppointmentID, ServiceID)`, each service may appear at most once per appointment.
> - **Authoritative End Time (BR6):** Flask calculates `ApptEndTime = ApptDateTime + SUM(SERVICE.DurationHours)` for all selected services and recalculates it whenever booked services change. Do **not** invent fixed appointment durations.
> - **30-Minute Preparation Interval (BR8):** Active appointments (`Booked`, `Completed`) cannot overlap, and the next active appointment must start **no earlier than 30 minutes after the previous active appointment ends** (enforced by PostgreSQL exclusion constraint `no_overlap` on `tsrange(apptdatetime - interval '30 minutes', apptendtime)`). `Cancelled` and `No-show` appointments do **not** block the schedule.
> - **Price Snapshot (BR7) & BR4 Hair-Service Rule:** Each `APPOINTMENT_SERVICE` row snapshots `UnitPrice` at booking time. Under BR4, when `WithHairService = true`, ₱300 is recorded as the unit price of a qualifying nail service. **Ambiguity Note:** The paper does not specify *which* exact nail services qualify for ₱300 (e.g., whether Removal remains ₱150) or whether the backend auto-applies ₱300 vs. accepting owner-entered/confirmed `UnitPrice` overrides. Confirm with backend; frontend treats backend-returned `UnitPrice` and `service_total` as authoritative.
> - **Service Edit Protection (BR12):** Trigger `trg_service_total` rejects updating/removing booked services if the new `SUM(UnitPrice)` would fall below `SUM(PAYMENT.Amount)` already paid.
> - **Exact Enum Values (Table 3):** `BookingSource` ∈ `{'Instagram', 'Social Media', 'In Person'}`; `Status` ∈ `{'Booked', 'Completed', 'Cancelled', 'No-show'}`.

### 2.1 List Appointments `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /appointments`
- **Purpose:** Retrieve appointments for Month, Week, Day, and Agenda views.
- **Query Parameters:** `start_date` (`YYYY-MM-DD`), `end_date` (`YYYY-MM-DD`), `status` (`Booked` | `Completed` | `Cancelled` | `No-show`), `booking_source` (`Instagram` | `Social Media` | `In Person`), `customer_id` (optional), `payment_status` (optional provisional filter)
- **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 101,
        "customer_id": 12,
        "customer_name": "Mia Santos",
        "appt_datetime": "2026-12-01T10:00:00",
        "appt_end_time": "2026-12-01T13:00:00",
        "booking_source": "Instagram",
        "with_hair_service": false,
        "design_note": "Sheer pink almond tips with silver star charm",
        "design_received": true,
        "status": "Booked",
        "services": [
          { "service_id": 1, "service_name": "Softgel Extensions", "duration_hours": 2.5, "unit_price": 350.00 },
          { "service_id": 4, "service_name": "Removal", "duration_hours": 0.5, "unit_price": 150.00 }
        ],
        "service_total": 500.00,
        "amount_paid": 150.00,
        "balance_due": 350.00,
        "payment_status": "partially_paid"
      }
    ]
  }
  ```
  *(Note: `customer_name`, `service_name`, `duration_hours`, `service_total`, `amount_paid`, `balance_due`, and `payment_status` are `[COMPUTED / PRESENTATION — PENDING BACKEND CONFIRMATION]`.)*
- **Errors:** `400`, `401`, `500`

### 2.2 Get Appointment Details `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /appointments/:id`
- **Purpose:** View full appointment details including booked `APPOINTMENT_SERVICE` items, `CUSTOMER` info (including allergies/preferences), and linked `PAYMENT` records.
- **Path Parameters:** `id` (required)
- **Response (`200 OK`):** Full appointment object + linked `payments: [...]`.
- **Errors:** `401`, `404`

### 2.3 Create Appointment `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `POST /appointments`
- **Purpose:** Create an `APPOINTMENT` and its `APPOINTMENT_SERVICE` rows; Flask calculates `ApptEndTime` (BR6) and records booking-time `UnitPrice` (BR7).
- **Request Body:**
  ```json
  {
    "customer_id": 12,
    "appt_datetime": "2026-12-03T14:00:00",
    "booking_source": "Instagram",
    "with_hair_service": false,
    "design_note": "Cat-eye nude short oval",
    "design_received": false,
    "service_ids": [1]
  }
  ```
  *(Note: If backend confirms owner-editable per-service `unit_price` for BR4 cases, payload may be `services: [{ service_id, unit_price? }]` — pending backend confirmation.)*
- **Validation Rules:** `customer_id`, `appt_datetime`, valid `booking_source`, and `service_ids.length >= 1` required (no duplicate `service_id`). Backend independently enforces all constraints, calculates `ApptEndTime`, and checks `no_overlap` (30-minute interval).
- **Response (`201 Created`):** Created appointment object with authoritative `appt_end_time`, `services` (with recorded `unit_price`), `service_total`, and `balance_due`.
- **Errors:** `400`/`422`, `409` (`no_overlap` scheduling conflict), `401`

### 2.4 Update Appointment `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `PUT /appointments/:id` *(or `PATCH` — backend to confirm)*
- **Purpose:** Edit date/time, booking source, `with_hair_service`, `design_note`, `design_received`, or booked services (`>= 1` required). Flask recalculates `ApptEndTime` (BR6), re-checks `no_overlap` (BR8), and PostgreSQL checks `trg_service_total` (BR12).
- **Path Parameters:** `id` (required)
- **Response (`200 OK`):** Updated appointment object.
- **Errors:** `400`/`422` (including `Services total is lower than the amount already paid`), `404`, `409` (overlap conflict)

### 2.5 Update Appointment Status `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `PATCH /appointments/:id/status`
- **Purpose:** Update `Status` to `Booked`, `Completed`, `Cancelled`, or `No-show`. Changing a `Cancelled`/`No-show` appointment back to `Booked`/`Completed` re-triggers `no_overlap` validation (BR8).
- **Path Parameters:** `id` (required)
- **Request Body:** `{ "status": "Completed" }`
- **Response (`200 OK`):** Updated appointment object.
- **Errors:** `400`/`422`, `404`, `409` (`no_overlap` conflict if reactivating into an occupied slot)

---

## Module 3: Clients Dashboard (Customer ID Cards & Profiles)
*Paper Table: `CUSTOMER` (with read links to `APPOINTMENT` and `PAYMENT`).*

> **Verified Customer Rules (BR5, Table 3):** `FullName` (required, max 60), `Address` (required, max 100), `ContactNo` (optional, max 15), `Allergies` (required, defaults to `'None'`), `Preferences` (optional), `SpecialRequests` (optional). No `email` field.

### 3.1 List & Search Customers `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /customers` *(or `/clients` — backend to confirm)*
- **Purpose:** Retrieve searchable, filterable, sortable `CUSTOMER` records.
- **Query Parameters:** `search` (optional: name, address, contact number), `sort_by` (`full_name` | `last_visit_date`), `sort_dir` (`asc` | `desc`), `has_outstanding_balance` (optional provisional filter)
- **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 12,
        "full_name": "Mia Santos",
        "address": "Tibanga, Iligan City",
        "contact_no": "09171234567",
        "allergies": "None",
        "preferences": "Almond shape, sheer neutral shades",
        "special_requests": "Prefers afternoon slots",
        "total_appointments": 4,
        "last_visit_date": "2026-11-20",
        "outstanding_balance": 350.00
      }
    ]
  }
  ```
  *(Note: `total_appointments`, `last_visit_date`, and `outstanding_balance` are `[COMPUTED / PRESENTATION — PENDING BACKEND CONFIRMATION]`.)*
- **Errors:** `401`, `500`

### 3.2 Get Customer Profile `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /customers/:id`
- **Purpose:** Load full `CUSTOMER` details (prominently displaying `allergies`, `preferences`, and `special_requests`).
- **Path Parameters:** `id` (required)
- **Response (`200 OK`):** Single customer object.
- **Errors:** `401`, `404`

### 3.3 Get Customer Appointment & Payment Histories `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /customers/:id/appointments` and `GET /customers/:id/payments` *(or via query filters `/appointments?customer_id=:id` & `/payments?customer_id=:id` — backend to confirm)*
- **Purpose:** Populate Appointment History and Payment/Refund History tabs inside a customer's profile.
- **Response (`200 OK`):** `{ "items": [...] }`
- **Errors:** `401`, `404`

### 3.4 Create Customer `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `POST /customers`
- **Purpose:** Add a new `CUSTOMER` record.
- **Request Body:**
  ```json
  {
    "full_name": "Claire Reyes",
    "address": "Poblacion, Iligan City",
    "contact_no": null,
    "allergies": "None",
    "preferences": "Short square, glossy gel polish",
    "special_requests": ""
  }
  ```
- **Validation Rules:** `full_name` (required, <= 60 chars), `address` (required, <= 100 chars), `allergies` defaults to `"None"` if left blank, `contact_no` optional (<= 15 chars).
- **Response (`201 Created`):** Created customer object.
- **Errors:** `400`/`422`

### 3.5 Update Customer `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `PUT /customers/:id` *(or `PATCH`)*
- **Purpose:** Edit `CUSTOMER` fields.
- **Path Parameters:** `id` (required)
- **Response (`200 OK`):** Updated customer object.
- **Errors:** `400`/`422`, `404`

---

## Module 4: Services Dashboard (Service Folders & Sheets)
*Paper Table: `SERVICE` (`ServiceID`, `ServiceName` UNIQUE <= 40, `Price > 0`, `DurationHours > 0`).*

> **Verified Service Pricing & Duration Rules (BR1–BR4, Table 3):**
> - **Individual Catalog Prices:** ₱350 for Softgel Extensions, Gel Polish, and Press-ons (BR2); ₱150 for Removal (BR3). `Price > 0` and `DurationHours > 0` (`NUMERIC(3,1)`, e.g., `2.5` hours — average service is 2–3 hours; do not invent hardcoded durations).
> - **Hair-Service Pricing Distinction (BR4):** Individual catalog prices are distinct from the total appointment amount. When `WithHairService = true`, ₱300 is recorded as `UnitPrice` in `APPOINTMENT_SERVICE` for a qualifying nail service. **Exact qualifying nail services are not specified in the paper and remain pending confirmation.**
> - **Availability & Deletion Note (Table 3 Finding):** `SERVICE` does **not** have an `IsActive` column in the paper's Table 3 physical design (unlike `SUPPLY`). Therefore:
>   - Service activation/deactivation (`is_active`) is marked **`[PROPOSED — NOT IN CURRENT PHYSICAL SCHEMA — PENDING BACKEND CONFIRMATION]`**.
>   - Permanent deletion (`DELETE /services/:id`) must **only** be offered in the UI if the backend confirms it is safe and permitted (e.g., not referenced by any `APPOINTMENT_SERVICE` row).

### 4.1 List Services `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /services`
- **Purpose:** Retrieve catalog services with prices and `duration_hours` for the Services folder view and Bookings service selector.
- **Query Parameters:** `search` (optional), `is_active` (optional — *only if backend adds service availability*)
- **Response (`200 OK`):**
  ```json
  {
    "items": [
      { "id": 1, "service_name": "Softgel Extensions", "price": 350.00, "duration_hours": 2.5 },
      { "id": 2, "service_name": "Gel Polish", "price": 350.00, "duration_hours": 2.0 },
      { "id": 3, "service_name": "Press-ons", "price": 350.00, "duration_hours": 2.0 },
      { "id": 4, "service_name": "Removal", "price": 150.00, "duration_hours": 0.5 }
    ]
  }
  ```
  *(Note: Example `duration_hours` values above are illustrative sample values only—actual studio service durations are configured in the database, never hardcoded in frontend logic.)*
- **Errors:** `401`, `500`

### 4.2 Get, Create & Update Service `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /services/:id`, `POST /services`, `PUT /services/:id` *(or `PATCH`)*
- **Request Body (`POST` / `PUT`):**
  ```json
  {
    "service_name": "Softgel Extensions",
    "price": 350.00,
    "duration_hours": 2.5
  }
  ```
- **Validation Rules:** `service_name` (required, unique, <= 40 chars), `price > 0`, `duration_hours > 0`.
- **Response (`200 OK` / `201 Created`):** Service object.
- **Errors:** `400`/`422`, `404`, `409` (duplicate `service_name`)

### 4.3 Activate / Deactivate or Delete Service (Conditional) `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Preferred Availability Control (If Backend Adds `is_active`):** `PATCH /services/:id/status` with `{ "is_active": false }`.
- **Permanent Deletion (Only If Backend Confirms Safe & Permitted):** `DELETE /services/:id` — returns `204`/`200` if unreferenced, or `409` if linked to historical `APPOINTMENT_SERVICE` rows.

---

## Module 5: Payments & Refunds Dashboard (Transaction Slips)
*Paper Tables: `PAYMENT`, `REFUND`, `APPOINTMENT`, `CUSTOMER`.*

> **Verified Financial Rules (BR11, BR12, BR18, BR21, Table 3):**
> - `PAYMENT` records `PaymentDate` (`DATE`), `Amount > 0`, and `Method` (`'Cash'` | `'GCash'` only).
> - Multiple payments per appointment are allowed; trigger `trg_payment_total` rejects any payment making `SUM(Amount) > SUM(APPOINTMENT_SERVICE.UnitPrice)`.
> - **Refunds do NOT reduce total paid** (trigger note under BR12); refunds are deducted only when calculating earnings (BR18).
> - `REFUND` records `PaymentID`, `RefundDate` (`DATE`), `Amount > 0`, `Method`, and required `Reason`; trigger `trg_refund_total` rejects refunds exceeding the original payment. **Free redos are not recorded.**
> - **No Official Receipt Printing / No GCash Integration:** The UI renders digital transaction records for internal studio tracking only.

### 5.1 List Payments & Summary `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /payments`
- **Query Parameters:** `start_date`, `end_date`, `method` (`Cash` | `GCash`), `customer_id`, `appointment_id`, `transaction_status` *(provisional)*
- **Response (`200 OK`):**
  ```json
  {
    "summary": {
      "total_sales": 7350.00,
      "cash_total": 3150.00,
      "gcash_total": 4200.00,
      "total_unpaid_balance": 350.00,
      "total_refunded": 150.00
    },
    "items": [
      {
        "id": 301,
        "appointment_id": 101,
        "customer_id": 12,
        "customer_name": "Mia Santos",
        "payment_date": "2026-12-01",
        "amount": 150.00,
        "method": "GCash",
        "transaction_status": "completed"
      }
    ]
  }
  ```
  *(Note: `summary`, `customer_name`, and `transaction_status` are `[PROVISIONAL / COMPUTED — PENDING BACKEND CONFIRMATION]`.)*
- **Errors:** `400`, `401`, `500`

### 5.2 Get Single Payment Detail `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /payments/:id`
- **Purpose:** View transaction slip details, linked appointment totals (`service_total`, `amount_paid`, `balance_due`), and linked `REFUND` rows.
- **Response (`200 OK`):** Payment object + appointment summary + `refunds: [...]`.
- **Errors:** `401`, `404`

### 5.3 List Unpaid / Partially Paid Appointments `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /payments/unpaid-balances` *(or `GET /appointments?unpaid_only=true` — backend to confirm)*
- **Purpose:** Show appointments where `SUM(PAYMENT.Amount) < SUM(APPOINTMENT_SERVICE.UnitPrice)`.
- **Response (`200 OK` — computed presentation view `[PENDING BACKEND CONFIRMATION]`):**
  ```json
  {
    "items": [
      {
        "appointment_id": 101,
        "customer_id": 12,
        "customer_name": "Mia Santos",
        "appt_datetime": "2026-12-01T10:00:00",
        "service_total": 500.00,
        "amount_paid": 150.00,
        "balance_due": 350.00,
        "payment_status": "partially_paid"
      }
    ]
  }
  ```

### 5.4 Record a Payment `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `POST /payments`
- **Request Body:**
  ```json
  {
    "appointment_id": 101,
    "payment_date": "2026-12-01",
    "amount": 350.00,
    "method": "Cash"
  }
  ```
- **Validation Rules:** `amount > 0`, `method` ∈ `{'Cash', 'GCash'}`, and cumulative appointment payments `<= service_total` (validated on frontend for UX; enforced by `trg_payment_total` on PostgreSQL).
- **Response (`201 Created`):** Created `PAYMENT` object + updated appointment `amount_paid` and `balance_due`.
- **Errors:** `400`/`422` (`Payments exceed appointment total`), `404`

### 5.5 List & Get Refunds `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /refunds` (query: `start_date`, `end_date`, `payment_id`, `refund_status` *(provisional)*) and `GET /refunds/:id`
- **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 11,
        "payment_id": 301,
        "appointment_id": 101,
        "customer_name": "Mia Santos",
        "refund_date": "2026-12-01",
        "amount": 150.00,
        "method": "GCash",
        "reason": "Removal service not performed",
        "refund_status": "processed"
      }
    ]
  }
  ```
  *(Note: `customer_name`, `appointment_id`, and `refund_status` are `[PROVISIONAL / COMPUTED — PENDING BACKEND CONFIRMATION]`. Confirm permitted `method` values with backend: Table 3 checks `'Cash'`/`'GCash'`, while BR21 prose leaves values unspecified.)*

### 5.6 Record a Refund `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `POST /refunds`
- **Request Body:**
  ```json
  {
    "payment_id": 301,
    "refund_date": "2026-12-01",
    "amount": 150.00,
    "method": "GCash",
    "reason": "Service adjustment"
  }
  ```
- **Validation Rules:** `amount > 0`, `reason` required (non-empty), `method` required (permitted values pending backend confirmation), and cumulative refunds for `payment_id` `<= original payment amount` (enforced by `trg_refund_total`). Free redos are never recorded.
- **Response (`201 Created`):** Created `REFUND` record.
- **Errors:** `400`/`422` (`Refunds exceed the payment amount`), `404`

---

## Module 6: Supplies Dashboard (Inventory, Suppliers, Purchases & Usage)
*Paper Tables: `SUPPLY`, `SUPPLIER`, `PURCHASE`, `PURCHASE_ITEM`, `SUPPLY_USAGE`.*

> **Verified Inventory & Expense Rules (BR13–BR17, Table 3):**
> - `SUPPLY`: `SupplyName` (<= 80, required), `Brand` (<= 40, **optional**), `Quantity` (int >= 0, default 0), `ReorderLevel` (int >= 0, default 1), `IsActive` (boolean, default `true`).
> - **BR14 Low-Stock & Inactive Rule:** Only **active** supplies with `Quantity <= ReorderLevel` appear in the low-supply list. Inactive supplies are hidden from the low-supply list, stay in historical records, **may still be used until `Quantity` reaches 0**, and can be reactivated.
> - `SUPPLIER`: `SupplierName` (<= 80, required) and `Platform` (<= 30, default `'Shopee'`).
> - `PURCHASE` + `PURCHASE_ITEM` (BR15, BR17): Composite PK `(PurchaseID, SupplyID)` (each supply appears at most once per purchase); `Quantity > 0`; **`UnitCost > 0`** representing the **actual amount paid per item, including shipping and after discounts or vouchers**. Trigger `trg_purchase_stock` adjusts `SUPPLY.Quantity` on INSERT/UPDATE/DELETE (and rejects negative stock).
> - `SUPPLY_USAGE` (BR16): `SupplyID`, `UsageDate` (`DATE`), `QuantityUsed > 0`, and required `Reason`. Trigger `trg_usage_stock` rejects deductions exceeding `Quantity`.

### 6.1 List & Get Supplies `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /supplies` (query: `search`, `is_active`, `low_stock_only`) and `GET /supplies/:id`
- **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 1,
        "supply_name": "Born Pretty 3-in-1 Nail Prep",
        "brand": "Born Pretty",
        "quantity": 1,
        "reorder_level": 2,
        "is_active": true,
        "is_low_stock": true
      },
      {
        "id": 14,
        "supply_name": "Chrome Powder",
        "brand": null,
        "quantity": 1,
        "reorder_level": 2,
        "is_active": false,
        "is_low_stock": false
      }
    ]
  }
  ```
  *(Note: `is_low_stock` is `[COMPUTED / PRESENTATION — PENDING BACKEND CONFIRMATION]` = `is_active && quantity <= reorder_level` per BR14.)*

### 6.2 Create, Update & Toggle Supply `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `POST /supplies`, `PUT /supplies/:id`, and `PATCH /supplies/:id/status` (`{ "is_active": boolean }`)
- **Request Body (`POST` / `PUT`):**
  ```json
  {
    "supply_name": "Lint-free Wipes",
    "brand": null,
    "quantity": 0,
    "reorder_level": 1,
    "is_active": true
  }
  ```
  *(Confirm with backend whether `POST /supplies` accepts an initial `quantity >= 0` or always starts at `0`.)*
- **Errors:** `400`/`422`, `404`

### 6.3 Suppliers CRUD `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /suppliers` (optional `search`), `GET /suppliers/:id`, `POST /suppliers`, `PUT /suppliers/:id`
- **Request Body (`POST` / `PUT`):** `{ "supplier_name": "Born Pretty Official Store", "platform": "Shopee" }` (UI defaults `platform` to `"Shopee"`).
- **Errors:** `400`/`422`, `404`

### 6.4 Purchases List, Detail, Create & Edit `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /purchases` (query: `start_date`, `end_date`, `supplier_id`), `GET /purchases/:id`, `POST /purchases`, *(and optionally `PUT /purchases/:id` / `DELETE /purchases/:id` since `trg_purchase_stock` supports UPDATE/DELETE — pending backend confirmation)*
- **POST Request Body:**
  ```json
  {
    "supplier_id": 1,
    "purchase_date": "2026-12-01",
    "items": [
      { "supply_id": 1, "quantity": 3, "unit_cost": 145.50 }
    ]
  }
  ```
- **Validation Rules:** `items.length >= 1`, no duplicate `supply_id` within the same purchase (composite PK), `quantity > 0`, and **`unit_cost > 0`** (BR17: actual amount paid per item including shipping and after vouchers/discounts).
- **Response (`201 Created`):** Created `PURCHASE` with `items` (`line_total = quantity * unit_cost` and `total_cost` as `[COMPUTED / PRESENTATION]`) and updated supply quantities.
- **Errors:** `400`/`422`, `404`

### 6.5 Supply Usage List & Record `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Requests:** `GET /supply-usage` (query: `supply_id`, `start_date`, `end_date`) and `POST /supply-usage`
- **POST Request Body:**
  ```json
  {
    "supply_id": 14,
    "usage_date": "2026-12-01",
    "quantity_used": 1,
    "reason": "Finished remaining chrome powder jar during nail art"
  }
  ```
- **Validation Rules:** Both active and inactive supplies with `quantity > 0` are selectable (BR14); `quantity_used > 0` and `<= current_supply.quantity`; `reason` required (BR16). Enforced by `trg_usage_stock`.
- **Response (`201 Created`):** Created `SUPPLY_USAGE` record + updated `SUPPLY.quantity`.
- **Errors:** `400`/`422` (`Not enough stock for this deduction`), `404`

---

## Module 7: Reports Dashboard (BR18 — Studio Metrics & Earnings)
*Paper Tables: Read-only backend aggregations across all 11 tables.*

> **Authoritative Formula (BR18):** `Earnings = Sales − Refunds − Expenses`, where `Expenses = SUM(PURCHASE_ITEM.Quantity × UnitCost)` (BR17). All calculations are owned by the backend.

### 7.1 Sales, Expenses & Earnings Report `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /reports/sales-earnings`
- **Query Parameters:** `period` (`daily` | `weekly` | `monthly`), `start_date`, `end_date` *(exact filter convention pending backend confirmation)*
- **Purpose:** Daily, weekly, and monthly sales; Cash vs. GCash totals; total refunds; total supply purchase expenses; and authoritative `earnings = sales - refunds - expenses`.
- **Response (`200 OK` — `[COMPUTED / PRESENTATION — PENDING BACKEND CONFIRMATION]`):**
  ```json
  {
    "period": "monthly",
    "range": { "start_date": "2026-11-01", "end_date": "2026-11-30" },
    "totals": {
      "sales": 7350.00,
      "refunds": 150.00,
      "expenses": 2100.00,
      "earnings": 5100.00
    },
    "payment_method_breakdown": {
      "Cash": 3150.00,
      "GCash": 4200.00
    },
    "series": [
      { "label": "2026-11-01", "sales": 700.00, "refunds": 0.00, "expenses": 450.00, "earnings": 250.00 }
    ]
  }
  ```

### 7.2 Customers, Busiest Days & Best-Selling Services Report `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /reports/studio-activity` *(or split per metric — backend to confirm)*
- **Query Parameters:** `start_date`, `end_date`
- **Purpose:** Total number of customers (`CUSTOMER`), busiest days (from `APPOINTMENT`), and best-selling services (from `APPOINTMENT_SERVICE` & `SERVICE`).

### 7.3 Low Supplies & Purchase Expenses Report `[PROPOSED — PENDING BACKEND CONFIRMATION]`
- **Request:** `GET /reports/inventory-expenses`
- **Query Parameters:** `start_date`, `end_date`
- **Purpose:** Active low-stock supplies (`IsActive = TRUE AND Quantity <= ReorderLevel` per BR14), supply usage totals (`SUPPLY_USAGE`), and supply purchase expenses (`PURCHASE` & `PURCHASE_ITEM`) grouped by `SUPPLIER`.

---

## Module 8: Yearly Record Refresh & Backup (BR20 — Strictly Backend/Database-Owned)

> **BR20 Verified Scope From Research Paper:**
> - **Exported yearly (and deletable by the owner after exporting):** `APPOINTMENT` (with `APPOINTMENT_SERVICE`), `PAYMENT`, `REFUND`, `PURCHASE` (with `PURCHASE_ITEM`), and `SUPPLY_USAGE`.
> - **Retained permanently:** `CUSTOMER`, `SERVICE`, `SUPPLIER`, and `SUPPLY`.
> - **Database Mechanics Noted in Paper:** During yearly cleanup, the backend deletes `PAYMENT` before `APPOINTMENT_SERVICE` (so `trg_service_total` does not block deletion) and sets `app.yearly_cleanup = 'on'` (so `trg_purchase_stock` does not alter stock quantities when deleting `PURCHASE_ITEM`).
> - **Frontend Boundary:** Yearly backup exports, database maintenance, and deletion are **strictly backend/database responsibilities**. The frontend does **not** perform, trigger, or assume endpoints for yearly backup/deletion. The Settings view remains **informational only** until the backend team confirms the exact BR20 server workflow and whether any UI integration is required.
