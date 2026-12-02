import type { SVGProps } from 'react';

/**
 * 1. Home Welcome / Quick-Action Accent: Minimalist 1.5px-stroke nail polish bottle + sparkle
 */
export function PolishSparkleIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" width={48} height={48} fill="none" aria-hidden="true" {...props}>
      <rect x="20" y="26" width="24" height="28" rx="8" fill="#EEF2FF" stroke="#0B101B" strokeWidth="1.5" />
      <path d="M26 26V14a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12" stroke="#0B101B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M27 38h10" stroke="#0B101B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M50 10v8M46 14h8" stroke="#0B101B" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="14" cy="20" r="2.5" fill="#FFF7ED" stroke="#0B101B" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * 2. Home Right Panel Emblem: Clean monoline arch & salon lamp silhouette
 */
export function StudioArchIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 72" width={112} height={68} fill="none" aria-hidden="true" {...props}>
      <path d="M18 64V36a28 28 0 0 1 56 0v28" fill="#ECFDF5" stroke="#0B101B" strokeWidth="1.5" />
      <path d="M10 64h100" stroke="#0B101B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M84 64V30c0-6 5-10 11-10h5" stroke="#0B101B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M97 16h12l-3 9H100l-3-9Z" fill="#EEF2FF" stroke="#0B101B" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 3. Clients Care / Allergy Badge: Delicate 1.5px-stroke monoline hand/sparkle icon
 */
export function AllergyCareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" fill="#FEF2F2" stroke="#E5484D" strokeWidth="1.5" />
      <path d="M12 7.5v5" stroke="#E5484D" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="16" r="0.8" fill="#E5484D" />
    </svg>
  );
}

/**
 * 4. Payments Wallet Card Pattern: Clean geometric curve SVG overlay (21059.jpg)
 */
export function WalletCurvePattern({
  accentColor = '#10B981',
  ...props
}: SVGProps<SVGSVGElement> & { accentColor?: string }) {
  return (
    <svg
      viewBox="0 0 240 120"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M140 -10c-22 38 8 76 48 92 24 10 46 6 62-4"
        stroke={accentColor}
        strokeOpacity="0.24"
        strokeWidth="1.5"
      />
      <path
        d="M170 -10c-18 32 10 64 44 76 16 6 30 4 42-2"
        stroke="#0B101B"
        strokeOpacity="0.1"
        strokeWidth="1.5"
      />
      <circle cx="206" cy="28" r="18" fill={accentColor} fillOpacity="0.12" />
    </svg>
  );
}
