# CuticleDocklet — Frontend Workspace (`frontend/`)

This isolated workspace holds the **React + TypeScript + Vite** frontend for **cLaws & Order Nail Studio** (`CuticleDocklet`).

## Current Status
- Workspace directory prepared and protected with `.gitignore`, `.env.example`, and local-only `.env.local` (`VITE_DATA_SOURCE=mock`).
- Phase 2 architecture and contract documentation lives in `../docs/`:
  - `../docs/FRONTEND_OWNERSHIP.md`
  - `../docs/API_CONTRACTS.md`
  - `../docs/INTEGRATION_GUIDE.md`
  - `../docs/LOCAL_WORKFLOW.md`
- **Phase 3 (dependency installation and Vite initialization) has NOT started yet.**

## Environment Protection
- Commit `.env.example` (template only, no secrets).
- Never commit `.env.local` (ignored by `.gitignore`).
- Keep `VITE_DATA_SOURCE=mock` during independent frontend development; switch to `api` only during Phase 9 Flask integration.
