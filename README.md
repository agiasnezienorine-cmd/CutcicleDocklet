# CuticleDocklet — cLaws & Order Nail Studio Management System

Responsive, iOS-inspired booking, client, service, payment, supply, and financial reporting workspace built for **cLaws & Order Nail Studio**.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, CSS Modules, Motion, `@phosphor-icons/react`, `@fontsource-variable/plus-jakarta-sans`
- **Testing:** Playwright E2E (`frontend/tests/cuticledocklet.spec.js`), `axe-core`

## Local Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

By default, `frontend/.env.example` configures mock mode (`VITE_DATA_SOURCE=mock`) for standalone UI testing. For Flask backend integration, set `VITE_DATA_SOURCE=api` and `VITE_API_BASE_URL=/api` (see `docs/INTEGRATION_GUIDE.md` and `docs/API_CONTRACTS.md`).

## Verification Commands

```bash
cd frontend
npm run typecheck
npm run build
npm run test:e2e
```
