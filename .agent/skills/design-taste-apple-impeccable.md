---
name: design-taste-apple-impeccable
description: Apple HIG, Impeccable Design, Taste Skill, and UI/UX Pro Max visual rules for CuticleDocklet (cLaws & Order Nail Studio).
---

# Design Taste: Apple HIG × Impeccable × UI/UX Pro Max

Follow these visual and layout rules on every CuticleDocklet screen, component, and refactor.

## 1. Typography (`Inter` + Tabular Discipline)
- **Primary font**: `'Inter', -apple-system, BlinkMacSystemFont, sans-serif`.
- **Tabular numerals**: Apply `font-variant-numeric: tabular-nums` on **every**:
  - `₱` currency amount (totals, deposits, remaining balances, service prices)
  - Dates and times (appointments, 30-min prep windows, report ranges)
  - Stock counts and reorder thresholds
- **Headings**: Any heading `>= 20px` must use tight optical tracking (`letter-spacing: -0.025em`) and crisp weight (`600` or `700`).
- **Labels & Eyebrows**: Uppercase micro-labels (`11px–12px`, `letter-spacing: 0.06em`, `font-weight: 600`) in muted slate for section context without visual noise.

## 2. Palette: Obsidian Navy & Crisp White
- **Primary Ink & Primary Accents**: `#0B101B` (Obsidian Navy)
- **Card Surfaces**: `#FFFFFF` squircle cards with `border-radius: 16px` to `24px`
- **App Canvas**: `#F2F4F7`
- **Subtle / Nested Surfaces**: `#F5F6F8` (table headers, inset pills, secondary wells)
- **Hairline Borders**: `1px solid #E4E7EC` (prefer crisp 1px hairlines over heavy drop shadows)
- **Semantic Status**:
  - Required / Business-Rule Violation / Error: `#E5484D`
  - Live / Paid / Completed / Healthy Stock: `#22C55E`

## 3. High-Taste Restraint & Layout
- **Generous Whitespace**: `20px–24px` internal card padding; clear vertical rhythm (`16px–24px` gaps between sections).
- **Zero Generic AI Clutter**: No gratuitous gradients, neon glows, decorative sparkles, or redundant icons. Every element earns its pixels.
- **Optical Alignment**: Align icons, badges, and numeric columns optically (right-align `₱` currency columns in tables/ledgers).
- **Responsive Without Overflow**: Every view must adapt cleanly across **phone** (`<= 640px`), **tablet** (`641px–1024px`), and **laptop/desktop** (`>= 1025px`) with **zero horizontal overflow** (`overflow-x: hidden` never used to mask broken grids—fix the grid/flex wrapping instead).
