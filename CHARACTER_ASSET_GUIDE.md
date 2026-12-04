# CuticleDocklet — Original Character & Storefront Asset Guide

## 1. Asset Preservation Rules
- All original brand artwork in `frontend/public/monoline/` is treated as an **immutable master reference**.
- **Never** generate replacement characters, alter facial features/proportions/hairstyles, apply `svg2roughjs` distortion to characters, or replace characters with emojis or stock icons.
- Render all character illustrations **borderless** (`border: none`, `box-shadow: none`, `background: transparent`) with `object-fit: contain` (never stretched or cropped).

## 2. Master Asset Inventory (`frontend/public/monoline/`)

| Filename | Format & Size | Dimensions (`viewBox`) | Transparency | Contents / Poses | Intended Placement | Tracing / Status |
|---|---|---|---|---|---|---|
| `carlyn-owner.svg` | SVG (`7,905` B) | `0 0 512 512` | Transparent | Owner portrait (`Carlyn`), monoline black `#111111` ink | Header profile, `Home` Quick Book, `Services` Receipt, `Reports` BR20 Backup bar | Authentic traced SVG |
| `nail-studio.svg` | SVG (`63,460` B) | `0 0 1024 1024` | Transparent | `cLaws & Order` nail studio storefront booth | `Home` Studio Booth Hero (`BR18`) | Authentic traced SVG |
| `clients-sheet-ink.svg` | SVG (`32,521` B) | `0 0 512 512` | Transparent | 3×3 sprite sheet (9 distinct client head portraits, varied expressions & hairstyles) | `Clients` Directory & Profile, `Home` Weekly Schedule, `Bookings` Next Set & Popover | Authentic traced SVG |
| `clients-sheet-maroon.svg` | SVG (`93,895` B) | `0 0 1325 784` | Transparent | 4×3 sprite sheet (12 distinct client head portraits, varied hairstyles & glasses) | `Clients` Directory & Profile, `Home` Weekly Schedule, `Bookings` Next Set & Popover | Authentic traced SVG |

## 3. Source Audit Note (Missing Raw Files)
- `frontend/public/monoline/raw/` is **not present** on disk (removed during an earlier asset cleanup before Phase 0).
- Therefore, the 4 SVG files listed above in `frontend/public/monoline/` are the canonical master assets in the repository. No new raster-to-SVG conversions or synthetic characters will be created.

## 4. Centralized Asset Registry
All modules must import asset paths and sprite-sheet metadata from:
- `frontend/src/assets/characterAssets.ts` (`CHARACTER_ASSETS`)
- `frontend/src/components/ClientAvatars.tsx` (`ClientDoodleAvatar`)

Do not hardcode ad-hoc `/monoline/*.png` or unverified paths in dashboard components.
