# CuticleDocklet — Phase 2 Design System (`master.md`)
**Studio:** cLaws & Order Nail Studio (Tibanga, Iligan City)  
**Owner / Solo User:** Ms. Carlyn Faith Catane  
**Aesthetic:** Tactile Pastel Studio Bento + Hand-Drawn `roughjs` Accents  

---

## 1. Typography
- **Display & Headings (`--font-display`):** `Quicksand` (weights `500`, `600`, `700`) — soft-rounded, friendly headings, greetings (`Hi, Carlyn 👋`), and card titles.
- **Body, Tabular & Data (`--font-sans`):** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) with `font-variant-numeric: tabular-nums` for `₱` currency values, timestamps, prep buffers, and inventory meters.

---

## 2. Color & Surface Tokens
| Token | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#F7F5F2` | Warm milky-studio canvas |
| `--bg-surface` | `#FFFFFF` | Crisp bento cards (`border-radius: 24px`, `padding: 24px`) |
| `--bg-panel-tint` | `#EEF4FA` | Right Studio Snapshot Panel (desktop `320px`) |
| `--bg-panel-warm` | `#F3ECE8` | Secondary warm studio surface |
| `--ink-dark` | `#18181B` | Active nav pills, floating chart value pills, dark history drawer |
| `--text-primary` | `#18181B` | Primary headings & data |
| `--text-secondary` | `#52525B` | Subtitles, timestamps, labels |
| `--border-hairline` | `#E7E5E4` | Subtle card borders & table dividers |

### Pastel Color-Coded Status & Category Tokens
| Token | Value | Usage |
|---|---|---|
| `--pastel-blush` | `#FCE7F3` | Softgel Extensions / Design Needed / Active Client Card |
| `--pastel-sky` | `#E0F2FE` | Gel Polish / Booked Slots / Sales Sparkline |
| `--pastel-lavender` | `#EDE9FE` | Press-On Nails / Expenses Sparkline |
| `--pastel-peach` | `#FFEDD5` | Removal / Low-Supply Warning |
| `--pastel-highlight` | `#FDE047` | Selected Client Card / Next Set Highlight |
| `--status-danger` | `#DC2626` | Allergy Warning (BR5) / Schedule Conflict (BR8) |
| `--status-success` | `#16A34A` | Completed / Design Received (BR9) |

---

## 3. Hand-Drawn Studio Touches (`roughjs`)
- Used subtly via `<RoughDivider />` and `<RoughHighlight />` SVG overlays:
  - Sketchy horizontal card dividers (`roughness: 1.4`, `stroke: #D6D3D1`).
  - Hand-drawn outline accent on the active navigation pill and nail-art badge accents.
  - Paired with crisp `lucide-react` icons (`strokeWidth={1.9}`).

---

## 4. Layout Architecture
- **Desktop (`>= 1024px`):**
  - `72px` floating pill left icon rail (`border-radius: 28px`, `#FFFFFF`, soft diffused shadow).
  - Fluid `24px`-gap bento workspace (`--bg-canvas: #F7F5F2`).
  - `320px` tinted right Studio Snapshot Panel (`#EEF4FA`) showing owner **Carlyn Faith Catane**, live **30-Min Prep Buffer Status (BR8)**, **Next Appointment**, **Design Received Checklist (BR9)**, and **Low-Supply Alerts (BR14)**.
- **Mobile & Tablet (`< 1024px`):**
  - Collapsible top Studio Summary drawer for instant 1-minute mobile booking access.
  - Floating bottom glass pill dock (`backdrop-filter: blur(14px)`, `rgba(255,255,255,0.88)`).

---

## 5. Motion & Reactivity (`gsap` + CSS)
- **View Entrance:** `gsap.fromTo` staggered card entrance (`y: 14 -> 0`, `opacity: 0 -> 1`, `stagger: 0.05`, `duration: 0.35`, `ease: 'power2.out'`).
- **Tactile Hover:** `transform: translateY(-3px)` with diffused studio shadow.
- **Pop-Out Active Row (Home):** `translateX(-8px) scale(1.015)` with `0 16px 32px rgba(24, 24, 27, 0.1)`.
- **Live Reactivity:** All KPIs, chart bars, 30-min prep hatches, stock meters, and alert badges update immediately from `StoreContext` and `AlertContext`.
