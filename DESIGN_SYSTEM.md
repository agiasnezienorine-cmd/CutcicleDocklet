# CuticleDocklet — Editorial Ink & Paper Design System

## 1. Brand Identity
- **Product:** CuticleDocklet (`cLaws & Order Nail Studio`)
- **Location:** Tibanga, Iligan City, Philippines
- **Positioning:** A commercial-grade studio management application styled as a curated editorial ink sketchbook and tactile stationery archive.

## 2. Art Direction
**Editorial Ink & Paper** balances three visual pillars:
1. **Paper:** Warm ivory and cream backgrounds (`#FCFBF7`, `#FBF8F1`) with crisp `#FFFFFF` data wells.
2. **Ink:** Strong editorial typography, controlled monoline outlines (`#111111`, `#B8B5AE`), and authentic character/storefront illustrations.
3. **Dimension:** Protected 3D embossed interactive buttons (`--obsidian-emboss-bg` + `--obsidian-emboss-shadow`), restrained shadows, and selective `#0D0D0F` dark anchor cards.

Sketch styling is applied selectively to designated decorative containers, dividers, folder tabs, receipts, and chart accents — never as messy scribbles or global button overrides.

## 3. Color Palette
| Purpose | Token | Hex |
|---|---|---|
| Main paper background | `--bg-canvas` | `#FCFBF7` |
| Secondary paper | `--paper-secondary` | `#FBF8F1` |
| Clean data surfaces | `--bg-surface` | `#FFFFFF` |
| Primary ink | `--ink-dark` / `--text-primary` | `#111111` |
| Secondary ink | `--text-secondary` | `#3F3F46` |
| Muted ink | `--ink-muted` | `#777777` |
| Fine sketch lines | `--sketch-line` | `#B8B5AE` |
| Subtle paper divisions | `--border-hairline` | `#E7E3DA` |
| Dark anchor cards | `--dark-glass-bg` | `#0D0D0F` |
| White artwork on dark cards | `--ink-on-dark` | `#FFFFFF` |
| Danger / BR5 / BR14 | `--status-danger` | `#E5484D` |
| Healthy / Live / Paid | `--status-success` | `#22C55E` |
| Warning | `--status-warning` | `#F59E0B` |

## 4. Typography
- **Display / Titles:** `--font-display`: `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif` (headings `>= 20px` use `letter-spacing: -0.025em` and weight `600`/`700`).
- **Interface / Operational Data:** `--font-sans`: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
- **Tabular Numerals:** `font-variant-numeric: tabular-nums` is mandatory on all `₱` currency amounts, dates, times, 30-min prep windows, and stock counts.

## 5. Spacing Scale
- `--space-1`: `4px`
- `--space-2`: `8px`
- `--space-3`: `12px`
- `--space-4`: `16px`
- `--space-5`: `20px`
- `--space-6`: `24px`
- `--space-8`: `32px`

## 6. Border & Line Weights
- **Hairline paper divider:** `1px solid #E7E3DA`
- **Fine sketch line:** `1.25px` (`#B8B5AE` or `#111111`)
- **Monoline ink frame:** `1.5px solid #111111`
- **RoughJS SVG strokes:** `strokeWidth: 1.5`, `roughness: 1.1–1.25` (controlled, never jittery or illegible).

## 7. Sketch Primitives
- `SketchBox` (`frontend/src/components/SketchBox.tsx`): Reusable `roughjs` container with variants `box`, `folder`, `receipt`, `pill`, and `dark`. Uses deterministic `seed` values and `ResizeObserver` so borders stay crisp across viewports.
- `SketchDivider`: Hand-inked horizontal divider (`stroke="#B8B5AE"` or `"#111111"`).

## 8. Paper Surfaces
- Canvas gradient: `linear-gradient(180deg, #FCFBF7 0%, #FBF8F1 100%)`
- Data tables, calendar grids, and form wells sit on `#FFFFFF` for maximum contrast and readability.

## 9. Card Styles
- **Editorial Data Cards:** `#FFFFFF` with `1px solid #E7E3DA` or `1.5px solid #111111`.
- **Folder-Tab Cards:** `SketchBox variant="folder"` for `Quick Book`, `Supply Health`, `Client Inspo (BR9)`, and `Visit Stamp`.
- **Receipt Cards:** `SketchBox variant="receipt"` for `Services` detail receipt and `Payments` (`BR12` / `BR21`) ledger receipt.
- **Lanyard ID Cards:** `Clients` directory cards with subtle organic border, lanyard slot, barcode lines, and borderless character portraits.
- **Dark Anchor Cards:** `#0D0D0F` surfaces (`Next Set Reminder`, `Cash Drawer`, `GCash Wallet`, `Hair Promo BR4`) with `#FFFFFF` text and line art.

## 10. Shadows
- **Paper Card Shadow:** `--shadow-card: 0 8px 24px -10px rgba(17, 17, 17, 0.06)`
- **Hover Shadow:** `--shadow-hover: 0 12px 28px -10px rgba(17, 17, 17, 0.12)`
- **Embossed Control Shadow (Protected):** `--obsidian-emboss-shadow`

## 11. Iconography
- **Interface Controls:** `lucide-react` with consistent thin stroke (`strokeWidth={1.6}`).
- **Editorial Accents:** `@oreo-design/doodle-icons` (`<DoodleIcon boilId="boil" />`) used sparingly for section accents and empty states.

## 12. Character Illustration Rules
See [CHARACTER_ASSET_GUIDE.md](./CHARACTER_ASSET_GUIDE.md). Characters are always rendered borderless (`border: none`, `box-shadow: none`, `background: transparent`), undistorted (`object-fit: contain`), and never replaced with generic mascots or emojis.

## 13. Responsive Breakpoints
- **Phone:** `<= 640px` (single-column stack, touch targets `>= 36px`, adapted hierarchy)
- **Tablet:** `641px–1024px` (2-column / collapsible sidebars)
- **Laptop / Desktop:** `>= 1025px` (12-column Bento grids; `Bookings` `span 3` + `span 9`)
- Every grid/flex child enforces `box-sizing: border-box` and `min-width: 0` with zero horizontal overflow.

## 14. Accessibility
- High-contrast `#111111` ink on `#FCFBF7` / `#FFFFFF` (`> 14:1` contrast ratio).
- Visible `:focus-visible` outlines (`2px solid #111111`, `outline-offset: 2px`) on interactive controls.
- Semantic `<button>`, `aria-label`, and `role="switch"` attributes preserved across all modules.

## 15. Animation
- `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)` for modals, drawers, and notification toasts.
- `--ease-snappy: cubic-bezier(0.22, 1, 0.36, 1)` for tabs, rows, and press states.
- GPU-only properties (`transform`, `opacity`).

## 16. Reduced-Motion Support
- `App.tsx` wraps the app in `<MotionConfig reducedMotion="user">`.
- Global `@media (prefers-reduced-motion: reduce)` collapses transitions and disables boil/entrance transforms.

## 17. Shared Components
- `frontend/src/components/SketchBox.tsx` (`SketchBox`, `SketchDivider`)
- `frontend/src/components/StudioCharts.tsx` (`RadialTickDial`, `StudioRevenueBars`, `EarningsTrendLine`, `SupplyAdherenceCard`)
- `frontend/src/components/ClientAvatars.tsx` (`ClientDoodleAvatar`)
- `frontend/src/assets/characterAssets.ts` (`CHARACTER_ASSETS`)

## 18. Protected Embossed Button Styles (Non-Override Boundary)
The following classes and tokens are **strictly protected** and must never inherit `roughjs` borders, flat backgrounds, or altered radii:
- **Tokens:** `--obsidian-emboss-bg`, `--obsidian-emboss-shadow`
- **Protected Classes:** `.coralCta`, `.pillBtnActive`, `.newBookingBtn`, `.segBtnActive`, `.dayHeadActive`, `.circleActionPrimary`, `.calDaySelected`, `.barBtnPrimary`, `.primaryBtn`, `.quickNoteBtn`, `.embossBtn`, `.passSwitchActive`, `.tabBtnActive`, `.confirmGreenBtn`, `.zoneChipActive`, `.iosSwitchOn`
- **Press Physics:** `transform: scale(0.97)` on `:active` must remain untouched.
- **Boundary Rule:** `SketchBox` renders its SVG border only around its own wrapper (`pointer-events: none; z-index: 0`) and never targets or styles child `<button>` elements.
