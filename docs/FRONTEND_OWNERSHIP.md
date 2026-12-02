# CuticleDocklet — Frontend Ownership & Collaboration Guide

## 1. Project Context & Scope of Frontend Ownership
CuticleDocklet is an internal, owner-only booking, sales, and supply management web application for **cLaws & Order Nail Studio** (Tibanga, Iligan City), governed by the research paper's Business Rules (**BR1–BR21**).

### Strictly Assigned Frontend Responsibilities (Your Ownership)
Your assigned responsibility is **strictly frontend development only**, including:
- User interface and visual design (Illustrated Studio entrance + 7 functional dashboards).
- Responsive layouts for phone, tablet, and laptop browsers (`360px`–`1440px`).
- Frontend components, reusable design-system primitives, and purposeful interactions.
- Client-side UX validation (aligned with BR1–BR21; never replacing backend enforcement).
- Displaying backend data and backend-authoritative calculated results.
- Loading, empty, success, and error UI states.
- Clearly labeled sample/mock data for independent frontend development (per Appendix C, only sample data is used for this class project; no real customer personal data is collected).
- Integration with Flask through agreed REST API contracts.

### Explicitly Outside Frontend Ownership (Groupmates' Responsibility — Protected)
Your work does **NOT** include:
- Database design or SQL schema modifications.
- Database tables, relationships, CHECK constraints, exclusion constraints, triggers, or migrations.
- Flask routes, controllers, or backend business logic.
- Backend authentication implementation (BR19).
- Database maintenance, backup exports, or yearly cleanup/deletion execution (BR20).

### Project Scope Exclusions (Per Research Paper)
The following features are explicitly excluded from CuticleDocklet and must **not** be built into the frontend:
- Hair service records or hair service management (only the `WithHairService` indicator on a nail appointment is recorded).
- Online self-booking by customers or any customer-facing portal (BR19: owner-only).
- Automatic customer reminders, SMS, or email notifications.
- Printing of official receipts.
- Direct GCash payment gateway integration (GCash payments are recorded manually by the owner).
- Deposits, cancellation fees, or no-show penalty policies (BR10).
- Recording free redos as transactions or refunds (BR21).
- Social media posting/promotion tools, equipment maintenance, payroll, and offline operation.

---

## 2. Final Frontend Folder Structure & File Ownership Map

All frontend code lives inside one isolated directory (`<frontend-root>/`):

```text
<frontend-root>/
├── docs/
│   ├── FRONTEND_OWNERSHIP.md       # Ownership boundaries, proposed stack, and run instructions
│   ├── API_CONTRACTS.md            # Proposed REST contracts verified against BR1–BR21 & Table 3
│   └── INTEGRATION_GUIDE.md        # Env vars, URL convention, mock/API switch, Flask cutover
├── public/
│   └── favicon.svg                 # cLaws & Order Nail Studio icon
├── src/
│   ├── app/
│   │   ├── App.tsx                 # Root shell (Router, neutral Auth boundary, Toast provider)
│   │   ├── routes.tsx              # Route definitions (Illustrated Studio + 7 dashboards + auth/settings)
│   │   └── AppLayout.tsx           # Persistent nav (desktop slim sidebar, tablet rail, mobile nav)
│   ├── assets/
│   │   ├── studio/                 # Modular, independently interactive SVG studio objects
│   │   └── textures/               # Lightweight SVG paper & cork patterns
│   ├── components/
│   │   ├── ui/                     # Reusable UI primitives (Button, Input, Select, Modal, Drawer,
│   │   │                           # Badge, Tabs, Table, Card, EmptyState, ErrorState, Skeleton)
│   │   └── feedback/               # Toast notifications, ConfirmDialog, MockModeBanner
│   ├── features/
│   │   ├── studio/                 # Illustrated Nail Studio entrance (wall + desk)
│   │   ├── dashboard/              # Module 1: Home Dashboard (Corkboard, Operational Alerts & Pending Tasks)
│   │   ├── bookings/               # Module 2: Bookings Dashboard (Calendar & under-1-minute booking flow)
│   │   ├── clients/                # Module 3: Clients Dashboard (Customer ID Cards & Profiles)
│   │   ├── services/               # Module 4: Services Dashboard (Service Folders: prices & durations)
│   │   ├── payments/               # Module 5: Payments & Refunds Dashboard (Cash & GCash records)
│   │   ├── supplies/               # Module 6: Supplies Dashboard (Inventory, Suppliers, Purchases, Usage)
│   │   ├── reports/                # Module 7: Reports Dashboard (Sales, Cash vs GCash, Expenses, Earnings)
│   │   ├── settings/               # Studio UI preferences, data-mode diagnostics & informational BR20 notice
│   │   └── auth/                   # Owner-only login UI + neutral authentication boundary (BR19)
│   ├── hooks/
│   │   ├── useAsyncData.ts         # Standardized loading / error / empty state + lightweight refresh listener
│   │   ├── useMutation.ts          # Standardized form submission + post-success domain refresh trigger
│   │   ├── useMediaQuery.ts        # Responsive breakpoint helper (phone, tablet, laptop layouts)
│   │   ├── useDebounce.ts          # Debounced search inputs (clients, services, supplies)
│   │   └── useReducedMotion.ts     # Honors OS prefers-reduced-motion setting
│   ├── mocks/
│   │   ├── data/                   # Realistic sample records aligned to BR1–BR21 (strictly labeled mock)
│   │   └── repositories/           # In-memory mock CRUD implementations matching repository interfaces
│   ├── services/
│   │   ├── config.ts               # Reads & validates VITE_DATA_SOURCE and VITE_API_BASE_URL
│   │   ├── apiClient.ts            # Single centralized fetch client + URL builder + ApiError normalizer
│   │   ├── refreshBus.ts           # Minimal domain refresh notifier (~25 lines, no caching store)
│   │   └── repositories/           # Real Flask API adapters + switcher (mock vs. api)
│   ├── styles/
│   │   ├── reset.css               # Cross-browser baseline
│   │   ├── tokens.css              # Design tokens (colors, typography, spacing, shadows, z-index)
│   │   ├── materials.css           # Physical material surfaces (paper, cork, folder, receipt, compartment)
│   │   └── global.css              # Typography defaults, keyboard focus rings, reduced-motion rules
│   ├── types/
│   │   ├── domain.ts               # TypeScript domain models aligned to BR1–BR21
│   │   ├── api.ts                  # Proposed API request/response DTOs & normalized ApiError
│   │   └── common.ts               # Shared filter, sort, and UI helper types
│   └── main.tsx                    # React DOM entry point
├── .env.example                    # Safe environment variable template (committed)
├── .env.local                      # Local developer overrides (gitignored, never committed)
├── index.html
├── package.json                    # Frontend dependencies & scripts (initialized only after Phase 3 approval)
├── tsconfig.json
└── vite.config.ts                  # Dev server (localhost:5173) + Node-only dev proxy config
```

### Ownership Boundaries Table

| Area | Owner | Policy |
| :--- | :--- | :--- |
| `<frontend-root>/**` | **Frontend (You)** | Full ownership of React UI, styles, assets, types, mocks, API client, and frontend docs. |
| Flask application (routes, business logic, `ApptEndTime` computation, auth, BR20 export/cleanup) | **Groupmates (Backend)** | **Protected.** Never modified from the frontend branch. |
| PostgreSQL / Supabase (11 tables, constraints, `no_overlap` exclusion, triggers, migrations) | **Groupmates (Database)** | **Protected.** Never redesigned, modified, or queried directly from the frontend. |
| Shared root repo files (`.gitignore`, root `README.md`, CI) | **Shared Team** | Coordinate with groupmates before making any change. |

---

## 3. Proposed Frontend Dependencies — Pending Approval

> **Status:** No package installation is authorized yet. Packages listed below will only be installed after separate, explicit approval to begin Phase 3.

### Proposed Core Frontend Stack (Phase 3 Runtime Dependencies)
| Package | Justification |
| :--- | :--- |
| `react`, `react-dom` | Core UI component model and DOM rendering. |
| `react-router-dom` | Real browser URLs, deep linking (e.g., `/clients/:id`), and back/forward navigation across the Illustrated Studio and 7 dashboards. |
| `motion` (`motion/react`) | Spring micro-interactions, modal/page transitions (`AnimatePresence`), and built-in reduced-motion support. |
| `lucide-react` | Tree-shakeable utility icons for controls, form fields, navigation, and status indicators (separate from bespoke SVG studio illustrations). |

### Proposed Dev Dependencies (Phase 3 Build & Type Safety)
| Package | Justification |
| :--- | :--- |
| `vite`, `@vitejs/plugin-react` | Local dev server (`http://localhost:5173`), Hot Module Replacement (HMR), and production bundling. |
| `typescript`, `@types/react`, `@types/react-dom` | Compile-time type checking for domain models, props, and API contracts. |

### Styling & Data Layer (Native — Zero Additional Packages)
- **Styling:** Native CSS (CSS Custom Properties + CSS Modules `.module.css`) — zero runtime overhead and full control over tactile paper, cork, folder, receipt, and compartment aesthetics.
- **Data Fetching & Sync:** Native browser `fetch` inside `apiClient.ts` + custom React hooks + a minimal domain refresh notifier (no third-party caching library).

### Deferred Dependencies (Not Proposed for Phase 3; Evaluated Only If Needed Later)
- `date-fns` — Evaluate in **Phase 7 (Bookings)** for calendar grid and date-range calculations.
- `recharts` — Evaluate in **Phase 7 (Reports)** only if real data charts require it over lightweight custom SVGs.
- `gsap` — Evaluate in **Phase 5 or 8** *only* if a multi-element studio choreography genuinely exceeds native CSS + Motion.

---

## 4. How to Run the Frontend Locally
> Applies only after Phase 3 project initialization and dependency installation are explicitly approved and completed.

1. Open `<frontend-root>` in your terminal.
2. Copy `.env.example` to `.env.local` and adjust values if needed.
3. Install approved dependencies:
   ```bash
   npm install
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

---

## 5. Git Collaboration Rules
- Dedicated frontend branch: `feature/cuticledocklet-frontend` (created only after inspecting the existing group repository's branches and folder structure).
- Keep commits small, descriptive, and strictly isolated to `<frontend-root>/`.
- Never overwrite, delete, or restructure groupmates' files.
