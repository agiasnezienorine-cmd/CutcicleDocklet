# CuticleDocklet — Project Agent Instructions

This repository uses persistent modular skills in `.agent/skills/`. **Read and follow all three skill files on every task** involving UI, styling, motion, state, or types:

1. **Design & Layout**: [`.agent/skills/design-taste-apple-impeccable.md`](.agent/skills/design-taste-apple-impeccable.md)
   - `Inter` typography with `tabular-nums` on `₱` currency, dates, and stock counts; `-0.025em` tracking on headings `>= 20px`.
   - Obsidian Navy (`#0B101B`), Crisp White squircles (`#FFFFFF`, `16px–24px`), `#F2F4F7` canvas, `#F5F6F8` subtle surfaces, `1px solid #E4E7EC` hairlines, `#E5484D` violations, `#22C55E` live/paid.
   - Zero horizontal overflow across phone, tablet, and laptop.

2. **Motion & Interaction Physics**: [`.agent/skills/emil-kowalski-motion.md`](.agent/skills/emil-kowalski-motion.md)
   - GPU-only `transform` and `opacity`, respecting `prefers-reduced-motion`.
   - `--ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`) for modals/toasts; `--ease-snappy` (`cubic-bezier(0.22, 1, 0.36, 1)`) for tabs, rows, and hover states.
   - `scale(0.97)` active press, `250ms` horizontal micro-shake (`±4px`) on blocked business-rule inputs, and auto-fading notifications (`~3.5s–4s` + `250ms` fade-out).

3. **Strict Types & Derived State**: [`.agent/skills/matt-pocock-strict-types.md`](.agent/skills/matt-pocock-strict-types.md)
   - Exact unions (`Status`, `BookingSource`, `Method`), zero `any`, and all KPIs, remaining balances (`BR12`), low-stock flags (`BR14`), and 30-min prep overlaps (`BR8`) derived from single-source-of-truth state (`BR1–BR21`).

## QA & Verification
- Playwright end-to-end tests live in `tests/cuticledocklet.spec.js` (covering `BR19`, `BR8`, `BR12`, `BR13/BR16`).
- Run `npm run typecheck` in `frontend/` before finishing TypeScript changes.
