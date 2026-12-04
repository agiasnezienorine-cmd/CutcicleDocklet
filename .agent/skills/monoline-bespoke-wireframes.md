---
name: monoline-bespoke-wireframes
description: Hand-drawn black-and-white ink sketch & monoline editorial wireframe rules for CuticleDocklet (cLaws & Order Nail Studio).
---

# Hand-Drawn Ink Sketch & Monoline Wireframes (CuticleDocklet)

Follow these visual and structural rules across all 7 CuticleDocklet dashboards so every surface feels like a cohesive, tactile hand-inked architectural wireframe rather than generic boxed grids.

## 1. Strict Monochrome Ink & Paper Palette
- **Paper Surfaces:** Warm cream/off-white paper (`#FCFBF7` / `#F7F7F7`) and crisp white (`#FFFFFF`).
- **Ink & Charcoal:** Crisp black ink (`#111111`), charcoal (`#3F3F46`), muted paper gray (`#E4E4E7` / `#F4F4F5`), and solid ink black (`#0D0D0F`) anchor blocks paired with white monoline art (`#FFFFFF`).
- **SVG-Only UI Assets:** Every icon, avatar, chart accent, and illustration in `frontend/src/` must use `.svg` (only `BR9` user-uploaded client inspo photos may be raster).
- **Zero Dense Comic Panels:** Keep generous breathing room inside cards; use subtle `roughjs` hachure/hatch fills (`fillStyle: 'hachure'` or `'cross-hatch'` at low opacity) only for accents, bars, or schematic zones.

## 2. Hand-Sketched `roughjs` Borders & Exemption for Interactive Buttons
- **Sketch Cards, Dividers & Charts:** Cards, folder tabs, receipt edges, calendar grids, and charts use `roughjs` / monoline SVG borders (`roughness: 1.1–1.5`, `stroke: '#111111'`, `strokeWidth: 1.5`) with slight natural corner wobble and hand-sketched SVG dividers.
- **MANDATORY EXEMPTION FOR CLICKING BUTTONS:** Never override, flatten, sketch-border, or restyle existing **3D embossed clicking buttons, pill buttons, active nav pills, iOS toggles, and `scale(0.97)` press physics**. Every button retains its exact 3D embossed appearance and interaction physics.
- **Line Art & Icons:** Use `@oreo-design/doodle-icons` (`<DoodleIcon boilId="boil" />`) and thin `lucide-react` (`strokeWidth={1.6}`).

## 3. Zero Layout Overflow
- Enforce `* { box-sizing: border-box; }` and `min-width: 0` on every grid/flex child.
- Keep the `Bookings` 12-column grid (`span 3` + `span 9`) and full-width calendar intact across desktop, tablet, and mobile.

## 4. Dashboard Domain Map
| Dashboard | Hand-Sketched Wireframe Signature |
|---|---|
| **Home** | Hand-sketched `cLaws & Order` Booth Hero (`/monoline/nail-studio.svg` + Net Earnings, Sales, Refunds, Expenses) + folder-tab `Quick Book` & `Supply Health` sketch gauge + sketched `Studio Revenue` & `Weekly Schedule` with borderless monoline characters. |
| **Bookings** | Hand-sketched ink borders (`roughjs`) + monoline sketch grid for the Big Calendar (`span 9`) with `BR8` `30m prep` indicators and `Next Set Reminder` (`span 3`). |
| **Clients** | Imperfect hand-sketched ID cards (lanyard slot, barcode lines, larger borderless character) + larger borderless selected character & hand-sketched visit calendar + monoline sketch boxes for `Visit Timeline`, `BR9` Inspo, and `Visit Stamp`. |
| **Services** | Search input + smaller hanging service cards (`BR4` Hair Combo & services) on a sketched store shelf rectangle + hand-sketched receipt card modal/panel with `Edit` / `Delete` actions. |
| **Payments** | Hand-drawn ink-sketch wallet cards (`Cash Drawer`, `GCash Wallet`, `Total Collected` / `BR12`) + sketched `Transactions Ledger` + perforated sketch receipt panel (`BR12` & `BR21`). |
| **Supplies** | Existing `Supplies Workstation` 3-column layout (`Stock Readiness`, `Studio Supplies`, `Nail Table Zone Map`, `Restock BR15` / `Use Stock BR16`) with hand-drawn ink-sketch borders and meters. |
| **Reports** | Hand-drawn ink-sketch charts (`Net Earnings BR18`, `Profit Margin`, `Busiest Studio Days`, `Best-Selling Services`) + sketched `Yearly Backup (BR20)` bar with `/monoline/carlyn-owner.svg`. |
