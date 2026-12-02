import type { StudioModuleId } from '../../studio/studioModules';

const INK = '#1B2A4A';

interface IllustrationProps {
  className?: string;
}

/** 1. HOME — Framed Corkboard with Pinned Notes & Pushpins */
export function CorkboardIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 220 148" fill="none" className={className} aria-hidden="true">
      {/* Hard offset shadow */}
      <rect x="14" y="14" width="198" height="126" rx="14" fill={INK} />
      {/* Outer wooden frame */}
      <rect x="8" y="8" width="198" height="126" rx="14" fill="#B88351" stroke={INK} strokeWidth="3" />
      {/* Inner cork surface */}
      <rect x="18" y="18" width="178" height="106" rx="8" fill="#D6A570" stroke={INK} strokeWidth="2.5" />
      {/* Subtle cork speckles */}
      <circle cx="32" cy="30" r="1.8" fill="#A97441" />
      <circle cx="176" cy="34" r="1.8" fill="#A97441" />
      <circle cx="182" cy="108" r="1.8" fill="#A97441" />
      <circle cx="34" cy="112" r="1.8" fill="#A97441" />
      {/* Pinned white paper sheet (left) */}
      <g transform="rotate(-2 65 72)">
        <rect x="30" y="34" width="76" height="78" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
        <line x1="42" y1="54" x2="92" y2="54" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="42" y1="68" x2="84" y2="68" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="42" y1="82" x2="88" y2="82" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="42" y1="96" x2="72" y2="96" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="68" cy="36" r="5.5" fill="#E86F5C" stroke={INK} strokeWidth="2.2" />
      </g>
      {/* Yellow sticky note (top right) */}
      <g transform="rotate(3 148 54)">
        <rect x="118" y="30" width="62" height="46" rx="5" fill="#FCE28B" stroke={INK} strokeWidth="2.5" />
        <line x1="128" y1="48" x2="168" y2="48" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="128" y1="60" x2="156" y2="60" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="149" cy="32" r="5" fill="#9ED0EE" stroke={INK} strokeWidth="2.2" />
      </g>
      {/* Blush sticky note (bottom right) */}
      <g transform="rotate(-3 148 98)">
        <rect x="122" y="82" width="58" height="34" rx="5" fill="#F2A7B3" stroke={INK} strokeWidth="2.5" />
        <line x1="132" y1="98" x2="166" y2="98" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="151" cy="84" r="4.5" fill="#A9DFBF" stroke={INK} strokeWidth="2.2" />
      </g>
    </svg>
  );
}

/** 2. BOOKINGS — Physical Ring-Bound Wall Calendar */
export function CalendarIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 184 152" fill="none" className={className} aria-hidden="true">
      {/* Hard offset shadow */}
      <rect x="18" y="24" width="154" height="120" rx="14" fill={INK} />
      {/* Calendar paper body */}
      <rect x="12" y="18" width="154" height="120" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      {/* Sky-blue header band */}
      <path d="M12 32C12 24.268 18.268 18 26 18H152C159.732 18 166 24.268 166 32V52H12V32Z" fill="#9ED0EE" stroke={INK} strokeWidth="3" />
      {/* Top binder rings */}
      {[42, 74, 106, 138].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="8" width="10" height="22" rx="5" fill="#E86F5C" stroke={INK} strokeWidth="2.5" />
        </g>
      ))}
      {/* Date grid cells */}
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4].map((col) => {
          const cx = 26 + col * 27;
          const cy = 64 + row * 22;
          const highlight =
            row === 0 && col === 2
              ? '#F2A7B3'
              : row === 1 && col === 1
                ? '#FCE28B'
                : row === 1 && col === 4
                  ? '#A9DFBF'
                  : '#FAF8F4';
          return (
            <rect
              key={`${row}-${col}`}
              x={cx}
              y={cy}
              width="20"
              height="16"
              rx="4"
              fill={highlight}
              stroke={INK}
              strokeWidth="2"
            />
          );
        }),
      )}
    </svg>
  );
}

/** 3. SERVICES — Upright Pastel Tabbed Service Folders */
export function ServiceFoldersIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 156 132" fill="none" className={className} aria-hidden="true">
      {/* Hard shadow */}
      <rect x="18" y="34" width="124" height="88" rx="12" fill={INK} />
      {/* Back sky folder */}
      <path d="M22 22H62L70 34H132C136.4 34 140 37.6 140 42V114H14V30C14 25.6 17.6 22 22 22Z" fill="#9ED0EE" stroke={INK} strokeWidth="3" />
      {/* Middle blush folder */}
      <path d="M62 30H102L110 42H134C137.3 42 140 44.7 140 48V116H14V42H54L62 30Z" fill="#F2A7B3" stroke={INK} strokeWidth="3" />
      {/* Front lilac folder */}
      <path d="M20 44H68L76 56H132C136.4 56 140 59.6 140 64V112C140 116.4 136.4 120 132 120H20C15.6 120 12 116.4 12 112V52C12 47.6 15.6 44 20 44Z" fill="#CFC0EC" stroke={INK} strokeWidth="3" />
      {/* White label sticker on front folder */}
      <rect x="34" y="72" width="84" height="30" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
      <line x1="46" y1="84" x2="106" y2="84" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="46" y1="94" x2="86" y2="94" stroke="#E86F5C" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** 4. CLIENTS — Client ID Cards on Mini Green Cutting Mat */
export function ClientCardsIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 164 132" fill="none" className={className} aria-hidden="true">
      {/* Cutting mat shadow */}
      <rect x="14" y="34" width="142" height="88" rx="12" fill={INK} />
      {/* Green cutting mat base */}
      <rect x="8" y="28" width="142" height="88" rx="12" fill="#2E7D63" stroke={INK} strokeWidth="3" />
      {/* White mat grid lines */}
      <line x1="20" y1="54" x2="138" y2="54" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <line x1="20" y1="86" x2="138" y2="86" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <line x1="56" y1="36" x2="56" y2="108" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <line x1="104" y1="36" x2="104" y2="108" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      {/* Back tilted ID card */}
      <g transform="rotate(6 92 64)">
        <rect x="52" y="22" width="84" height="62" rx="8" fill="#FCE28B" stroke={INK} strokeWidth="2.5" />
      </g>
      {/* Front Client ID badge */}
      <g transform="rotate(-3 74 70)">
        <rect x="24" y="32" width="96" height="68" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        {/* Lanyard slot */}
        <rect x="62" y="38" width="20" height="5" rx="2.5" fill="#FAF8F4" stroke={INK} strokeWidth="2" />
        {/* Avatar box */}
        <rect x="34" y="50" width="28" height="32" rx="6" fill="#F2A7B3" stroke={INK} strokeWidth="2.2" />
        <circle cx="48" cy="61" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <path d="M39 78C40.5 72.5 55.5 72.5 57 78" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        {/* ID text lines */}
        <rect x="70" y="52" width="38" height="7" rx="3" fill="#A9DFBF" stroke={INK} strokeWidth="1.8" />
        <line x1="70" y1="68" x2="108" y2="68" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="70" y1="78" x2="96" y2="78" stroke="#647491" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** 5. PAYMENTS — Serrated Receipt Slip & Cash/GCash Payment Card */
export function PaymentsReceiptIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 156 132" fill="none" className={className} aria-hidden="true">
      {/* Receipt shadow */}
      <path d="M36 18H116V118L106 111L96 118L86 111L76 118L66 111L56 118L46 111L36 118V18Z" fill={INK} />
      {/* Serrated thermal receipt */}
      <path d="M30 12H110V112L100 105L90 112L80 105L70 112L60 105L50 112L40 105L30 112V12Z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* Receipt header & lines */}
      <rect x="44" y="24" width="52" height="10" rx="4" fill="#FCE28B" stroke={INK} strokeWidth="2" />
      <line x1="44" y1="46" x2="96" y2="46" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="44" y1="58" x2="84" y2="58" stroke="#647491" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="44" y1="70" x2="96" y2="70" stroke={INK} strokeWidth="2" strokeDasharray="4 4" />
      <line x1="44" y1="84" x2="72" y2="84" stroke="#E86F5C" strokeWidth="2.8" strokeLinecap="round" />
      {/* Overlapping GCash / Cash mini slip card */}
      <g transform="rotate(8 112 88)">
        <rect x="78" y="64" width="64" height="42" rx="8" fill="#9ED0EE" stroke={INK} strokeWidth="2.8" />
        <rect x="86" y="74" width="16" height="10" rx="2.5" fill="#FCE28B" stroke={INK} strokeWidth="2" />
        <line x1="86" y1="94" x2="126" y2="94" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** 6. SUPPLIES — Nail Equipment Organizer with Polish Bottles & Tools */
export function SuppliesOrganizerIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 166 132" fill="none" className={className} aria-hidden="true">
      {/* Polish bottle 1 (Coral) */}
      <rect x="34" y="16" width="14" height="24" rx="4" fill={INK} />
      <rect x="24" y="38" width="34" height="38" rx="8" fill="#E86F5C" stroke={INK} strokeWidth="3" />
      <rect x="32" y="48" width="18" height="12" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
      {/* Polish bottle 2 (Blush) */}
      <rect x="76" y="12" width="14" height="26" rx="4" fill={INK} />
      <rect x="66" y="36" width="34" height="40" rx="8" fill="#F2A7B3" stroke={INK} strokeWidth="3" />
      <rect x="74" y="48" width="18" height="12" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
      {/* Nail file & brush (right compartment) */}
      <g transform="rotate(10 124 44)">
        <rect x="114" y="14" width="14" height="60" rx="7" fill="#A9DFBF" stroke={INK} strokeWidth="2.8" />
      </g>
      <g transform="rotate(-8 136 46)">
        <rect x="132" y="20" width="8" height="54" rx="4" fill="#FCE28B" stroke={INK} strokeWidth="2.5" />
      </g>
      {/* Organizer caddy shadow */}
      <rect x="16" y="64" width="140" height="58" rx="12" fill={INK} />
      {/* Organizer caddy body */}
      <rect x="10" y="58" width="140" height="58" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      {/* Compartment dividers */}
      <line x1="60" y1="58" x2="60" y2="116" stroke={INK} strokeWidth="2.5" />
      <line x1="106" y1="58" x2="106" y2="116" stroke={INK} strokeWidth="2.5" />
      {/* Front label tags */}
      <rect x="20" y="80" width="30" height="14" rx="4" fill="#FCE28B" stroke={INK} strokeWidth="2" />
      <rect x="68" y="80" width="30" height="14" rx="4" fill="#F2A7B3" stroke={INK} strokeWidth="2" />
      <rect x="116" y="80" width="24" height="14" rx="4" fill="#A9DFBF" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** 7. REPORTS — Manila Filing Folders & Bar-Chart Sheet */
export function ReportsFilingIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 160 132" fill="none" className={className} aria-hidden="true">
      {/* Shadow */}
      <rect x="18" y="34" width="128" height="88" rx="12" fill={INK} />
      {/* Back manila folder */}
      <path d="M22 24H66L74 36H134C138.4 36 142 39.6 142 44V114H14V32C14 27.6 17.6 24 22 24Z" fill="#F0BE6E" stroke={INK} strokeWidth="3" />
      {/* Peeking white chart sheet */}
      <rect x="30" y="16" width="96" height="72" rx="7" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
      {/* Mini bar chart on sheet */}
      <rect x="44" y="46" width="14" height="24" rx="3" fill="#9ED0EE" stroke={INK} strokeWidth="2" />
      <rect x="66" y="34" width="14" height="36" rx="3" fill="#E86F5C" stroke={INK} strokeWidth="2" />
      <rect x="88" y="26" width="14" height="44" rx="3" fill="#A9DFBF" stroke={INK} strokeWidth="2" />
      {/* Front folder flap */}
      <path d="M12 66H142V110C142 114.4 138.4 118 134 118H20C15.6 118 12 114.4 12 110V66Z" fill="#FCE28B" stroke={INK} strokeWidth="3" />
      {/* Folder label */}
      <rect x="52" y="82" width="52" height="20" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
      <line x1="62" y1="92" x2="94" y2="92" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Subtle non-interactive studio corner prop: Potted Plant */
export function StudioPlantProp({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 76 92" fill="none" className={className} aria-hidden="true">
      <path d="M38 50C38 30 22 20 14 26C10 30 18 46 38 50Z" fill="#6AA889" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 50C38 24 54 14 62 22C66 26 56 44 38 50Z" fill="#A9DFBF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 50C38 22 38 10 38 10C30 18 30 38 38 50Z" fill="#2E7D63" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 50H54L49 82C48.5 85 46 87 43 87H33C30 87 27.5 85 27 82L22 50Z" fill="#E86F5C" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <rect x="18" y="46" width="40" height="9" rx="4.5" fill="#F2A7B3" stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

/** Subtle non-interactive studio corner prop: Mini UV Nail Lamp */
export function UvNailLampProp({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 92 64" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="48" width="76" height="10" rx="5" fill={INK} />
      <path d="M10 46C10 22 24 10 46 10C68 10 82 22 82 46V52H10V46Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
      <path d="M24 52V40C24 30 32 24 46 24C60 24 68 30 68 40V52H24Z" fill="#CFC0EC" stroke={INK} strokeWidth="2.5" />
      <circle cx="46" cy="17" r="3" fill="#E86F5C" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}

export function StudioObjectArtwork({
  moduleId,
  className,
}: {
  moduleId: StudioModuleId;
  className?: string;
}) {
  switch (moduleId) {
    case 'home':
      return <CorkboardIllustration className={className} />;
    case 'bookings':
      return <CalendarIllustration className={className} />;
    case 'services':
      return <ServiceFoldersIllustration className={className} />;
    case 'clients':
      return <ClientCardsIllustration className={className} />;
    case 'payments':
      return <PaymentsReceiptIllustration className={className} />;
    case 'supplies':
      return <SuppliesOrganizerIllustration className={className} />;
    case 'reports':
      return <ReportsFilingIllustration className={className} />;
  }
}
