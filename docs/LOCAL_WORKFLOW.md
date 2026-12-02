# CuticleDocklet — Local Repository Structure & Frontend Development Workflow

## 1. Local Workspace Structure (`C:\Users\Hp\CutcicleDocklet`)

This project is organized as an **independent local workspace** designed so the `frontend/` directory can later be copied into or merged with your group's GitHub repository cleanly without restructuring.

```text
C:\Users\Hp\CutcicleDocklet\
├── .gitignore                      # Root protection (env secrets, node_modules, Python/Flask caches, OS clutter)
├── docs\                           # Preserved Phase 2 architecture, contracts & workflow docs
│   ├── FRONTEND_OWNERSHIP.md       # Frontend-only ownership boundaries & proposed stack
│   ├── API_CONTRACTS.md            # Proposed REST API contracts verified against BR1–BR21 & Table 3
│   ├── INTEGRATION_GUIDE.md        # Env vars, /api URL convention, mock/API switch, Flask cutover
│   └── LOCAL_WORKFLOW.md           # This file: local layout, env safety, local Git & future integration
└── frontend\                       # Isolated frontend workspace (ready for Phase 3 initialization)
    ├── .gitignore                  # Self-contained frontend ignore rules
    ├── .env.example                # Safe committed env template
    ├── .env.local                  # Local overrides (gitignored; defaults to VITE_DATA_SOURCE=mock)
    └── README.md                   # Frontend workspace overview
```

### Preservation Note
- **Verified workspace contents:** Only `docs/` (the three Phase 2 documents) existed prior to creating `frontend/` and root `.gitignore`. No backend or database files were present locally.
- If you later place a local copy of your groupmates' Flask backend (`backend/`) or SQL files (`database/`) inside `C:\Users\Hp\CutcicleDocklet\`, they will sit cleanly alongside `frontend/` without mixing files, and root `.gitignore` already protects Python virtual environments, caches, and database dumps.

---

## 2. Environment-File Protection Rules

| File | Tracked in Git? | Purpose |
| :--- | :--- | :--- |
| `frontend/.env.example` | **Yes (safe to commit)** | Documents required variable names and safe default values. Contains zero secrets. |
| `frontend/.env.local` | **No (gitignored)** | Your local developer settings (`VITE_DATA_SOURCE=mock`, `VITE_API_BASE_URL=/api`, `DEV_API_PROXY_TARGET=http://127.0.0.1:5000`). |

- **Browser-exposed variables (`VITE_` prefix):** Only `VITE_DATA_SOURCE` and `VITE_API_BASE_URL` are exposed to client-side code via `import.meta.env`.
- **Dev-server-only variable (no `VITE_` prefix):** `DEV_API_PROXY_TARGET` is read strictly by Node.js inside `vite.config.ts` and is never bundled into browser JavaScript.
- **Database protection:** Never store PostgreSQL connection strings or Supabase service-role keys in any frontend file.

---

## 3. Local-Only Git Setup (No GitHub Remote Yet)

> **Verified Check:** Git is **not currently installed** on this Windows PC (`git` was not found in `PATH` or standard Windows installation directories). No local Git repository has been initialized yet, and **no GitHub remote has been added**.

Whenever you are ready to enable local version control (keeping everything 100% local with **no GitHub connection**):

1. **Install Git for Windows:** Download and install from `https://git-scm.com/download/win` (keep the default option to add Git to `PATH`), then reopen PowerShell/VS Code.
2. **Verify Git works:**
   ```powershell
   git --version
   ```
3. **Initialize a local-only repository inside `C:\Users\Hp\CutcicleDocklet`:**
   ```powershell
   cd C:\Users\Hp\CutcicleDocklet
   git init -b main
   ```
4. **Create a clean baseline commit on `main` (manual, when you choose):**
   ```powershell
   git status
   git add .gitignore docs/ frontend/.gitignore frontend/.env.example frontend/README.md
   git commit -m "docs: establish Phase 2 docs and isolated frontend workspace"
   ```
   *(Verify `frontend/.env.local` does **not** appear in `git status`—confirming `.gitignore` is protecting it.)*
5. **Switch to your dedicated frontend development branch:**
   ```powershell
   git checkout -b feature/cuticledocklet-frontend
   ```
6. **Do NOT run `git remote add`** until you are ready to connect to your group's GitHub repository later.

---

## 4. Frontend Development Workflow (Once Phase 3 Is Approved)

1. All Phase 3–8 commands (`npm install`, `npm run dev`, `npm run build`) will run inside:
   ```text
   C:\Users\Hp\CutcicleDocklet\frontend
   ```
2. Vite serves the live preview at `http://localhost:5173` with Hot Module Replacement (HMR).
3. All UI modules develop against clearly labeled mock repositories (`VITE_DATA_SOURCE=mock`) aligned with **BR1–BR21** so you never need a running backend to build and visually test the entire frontend.
4. Make small, phase-aligned local commits on `feature/cuticledocklet-frontend` after each verified milestone.

---

## 5. Integrating With Your Group's GitHub Repository Later

Because `frontend/` is completely self-contained:
1. When you are ready to integrate, clone your group's GitHub repository into a separate folder and inspect its branch structure (`main` / `dev`).
2. Create `feature/cuticledocklet-frontend` off your team's integration branch.
3. Copy `frontend/` (excluding `node_modules/`, `dist/`, and `.env.local`) and `docs/` into the agreed isolated location in the group repo—leaving all Flask backend and PostgreSQL/SQL files untouched.
4. Coordinate Phase 9 API cutover using `docs/API_CONTRACTS.md` and `docs/INTEGRATION_GUIDE.md`, then switch `.env.local` to `VITE_DATA_SOURCE=api`.
