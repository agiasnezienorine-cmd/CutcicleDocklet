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

/**
 * 5. Home Greeting Line-Art: Tiny Nail Studio Storefront & Lamp (21484.jpg)
 */
export function NailStudioStorefrontIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 44 40" width={40} height={36} fill="none" aria-hidden="true" {...props}>
      <path d="M6 15h32l-3-8H9l-3 8Z" fill="#EBF3FC" stroke="#1659A8" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="8" y="15" width="28" height="19" rx="2" fill="#FFFDF8" stroke="#1659A8" strokeWidth="1.5" />
      <rect x="13" y="21" width="9" height="13" rx="1.5" fill="#EBF3FC" stroke="#1659A8" strokeWidth="1.5" />
      <path d="M26 23h6v5h-6z" stroke="#1659A8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 34h36" stroke="#1659A8" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 6. Monoline Service Icons (1.5px stroke in #1659A8)
 */
export function MonolinePolishIcon({ stroke = '#1659A8', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true" {...props}>
      <rect x="6.5" y="10" width="11" height="10.5" rx="3" stroke={stroke} strokeWidth="1.5" />
      <path d="M9.5 10V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V10" stroke={stroke} strokeWidth="1.5" />
      <path d="M9.5 15h5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function MonolineLampIcon({ stroke = '#1659A8', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true" {...props}>
      <path d="M4 17a8 8 0 0 1 16 0v2H4v-2Z" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8.5 14h7" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function MonolineTipsIcon({ stroke = '#1659A8', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true" {...props}>
      <path d="M8 20V9a4 4 0 0 1 8 0v11" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 12c1.2-.8 2.8-.8 4 0" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function MonolineRemoverIcon({ stroke = '#1659A8', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true" {...props}>
      <rect x="7" y="7" width="10" height="13.5" rx="2.5" stroke={stroke} strokeWidth="1.5" />
      <path d="M9.5 7V4.5h5V7M12 4.5V3M10 13.5h4" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 7. 10-Slot Stamp / Loyalty Row (21484.jpg 0/10 cup row adapted for nail visits)
 */
export function VisitStampRow({ count }: { count: number }) {
  const filled = Math.min(10, Math.max(0, count));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
      {Array.from({ length: 10 }, (_, idx) => {
        const active = idx < filled;
        return (
          <div
            key={idx}
            title={`Visit ${idx + 1}`}
            style={{
              height: 28,
              borderRadius: 8,
              backgroundColor: active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.14)',
              border: '1px dashed rgba(255, 255, 255, 0.4)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <svg viewBox="0 0 20 20" width={14} height={14} fill="none" aria-hidden="true">
              <path
                d="M6 15V8a4 4 0 0 1 8 0v7"
                stroke={active ? '#1659A8' : 'rgba(255,255,255,0.6)'}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {active ? <circle cx="10" cy="9" r="1.5" fill="#1659A8" /> : null}
            </svg>
          </div>
        );
      })}
    </div>
  );
}
