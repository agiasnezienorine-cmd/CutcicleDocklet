---
name: emil-kowalski-motion
description: Emil Kowalski interaction physics, hardware-accelerated transitions, auto-fading notifications, and micro-shake validation for CuticleDocklet.
---

# Emil Kowalski Interaction Physics

Motion in CuticleDocklet must feel physical, fast, and purposeful—never sluggish or decorative.

## 1. Core Performance & Accessibility Rules
- **GPU-only properties**: Animate **`transform`** and **`opacity`** only. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
- **Reduced motion**: Always wrap or override animations with `@media (prefers-reduced-motion: reduce)` so durations collapse to `0.01ms` and transforms are disabled for users who opt out.

## 2. Easing Curves & Tokens
Define and reuse these exact timing functions:
- `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);` — Modals, drawers, and notification toasts.
- `--ease-snappy: cubic-bezier(0.22, 1, 0.36, 1);` — Tabs, pop-out rows, pills, and hover states.

## 3. Signature Micro-Interactions
- **Tactile Active Press**: Buttons, nav pills, and action chips scale down on `:active`:
  ```css
  transform: scale(0.97);
  transition: transform 120ms var(--ease-snappy);
  ```
- **Modal & Sheet Entrance**:
  - Enter from `opacity: 0; transform: scale(0.96) translateY(8px)` → `opacity: 1; transform: scale(1) translateY(0)` over `240ms var(--ease-out-expo)`.
- **Blocked Business-Rule Micro-Shake (`250ms`)**:
  - When a user attempts an action blocked by a business rule (e.g., `BR8` 30-min prep overlap, `BR12` payment cap exceeded, `BR19` invalid owner login), trigger a `250ms` horizontal micro-shake (`±4px`) on the offending input or card:
    ```css
    @keyframes rule-shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-4px); }
      40% { transform: translateX(4px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }
    ```
- **Auto-Fading Notifications / Toasts**:
  - Notifications enter with `opacity: 0; transform: translateY(-6px) scale(0.98)` → `opacity: 1; transform: translateY(0) scale(1)` using `--ease-out-expo`.
  - **Auto-fade out after a few seconds** (default `3.5s–4s` visible, followed by a `250ms` `opacity: 1 → 0` + `translateY(-4px)` fade-out before removal from DOM). Manual dismiss must trigger the same smooth fade-out.
