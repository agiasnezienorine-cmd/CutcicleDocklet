---
name: matt-pocock-strict-types
description: Matt Pocock strict TypeScript unions, zero-any state discipline, and single-source-of-truth derived state for CuticleDocklet (BR1–BR21).
---

# Matt Pocock Strict Schema & State Discipline

Every domain entity, form payload, and derived metric in CuticleDocklet must be strictly typed and derived from a single source of truth.

## 1. Exact Discriminated & String Literal Unions
Never widen domain enums to `string`. Enforce exact union types matching the backend & `BR1–BR21` contracts:
- `Status`: `'Booked' | 'Completed' | 'Cancelled' | 'No-show'`
- `BookingSource`: `'Instagram' | 'Social Media' | 'In Person'`
- `Method`: `'Cash' | 'GCash'`

## 2. Zero Loose `any` States
- `any` is forbidden in application state, context values, repository adapters, and event handlers.
- Use `unknown` at untyped boundaries (e.g., `catch (err: unknown)` or raw API JSON) and narrow with type guards or schema parsers before use.
- Prefer `const` assertions (`as const`), `satisfies`, and exhaustive `switch` checks (`never` helper) when handling union variants.

## 3. Single-Source-of-Truth Derived State (`BR1–BR21`)
Never store redundant computed fields in React state or local caches when they can be derived from canonical tables (`appointments`, `services`, `payments`, `supplies`, `customers`):
- **KPI totals** (revenue, booking counts, completion rates) → derived via `useMemo` / pure selectors from canonical records.
- **Remaining balances** (`BR12`) → derived from `service.Price` minus sum of recorded `payments` for that appointment (never mutated independently).
- **Low-stock flags** (`BR14`) → derived from `supply.Quantity <= supply.ReorderLevel` (never a separate boolean that can drift out of sync).
- **30-minute prep overlap checks** (`BR8`) → computed purely from existing `'Booked'` appointments and service durations + 30-min buffer.
