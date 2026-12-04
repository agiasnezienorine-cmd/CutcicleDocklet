/**
 * Centralized immutable registry of CuticleDocklet's original character & storefront artwork.
 * See CHARACTER_ASSET_GUIDE.md for preservation rules.
 */
export const CHARACTER_ASSETS = {
  owner: {
    src: '/monoline/carlyn-owner.svg',
    alt: 'Carlyn — Studio Owner',
    viewBox: '0 0 512 512',
  },
  studioBooth: {
    src: '/monoline/nail-studio.svg',
    alt: 'cLaws & Order Nail Studio Booth',
    viewBox: '0 0 1024 1024',
  },
  studioBoothChecklist: {
    src: '/monoline/nail-studio-checklist.svg',
    alt: 'cLaws & Order Nail Studio Booth with Studio Checklist',
    viewBox: '0 0 1024 1024',
  },
  figmaStorefront: {
    src: '/monoline/Vector.svg',
    alt: 'cLaws & Order Nail Studio Storefront',
    viewBox: '0 0 391 454',
  },
  figmaApptTicket: {
    src: '/monoline/Rectangle 10.svg',
  },
  figmaApptAction: {
    src: '/monoline/Button - Mark Mia Santos completed.svg',
  },
  clientSheetInk: {
    src: '/monoline/clients-sheet-ink.svg',
    cols: 3,
    rows: 3,
    count: 9,
  },
  clientSheetMaroon: {
    src: '/monoline/clients-sheet-maroon.svg',
    cols: 4,
    rows: 3,
    count: 12,
  },
} as const;
