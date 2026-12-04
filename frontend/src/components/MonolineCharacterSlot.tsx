import { useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';

export type MonolineSlotId =
  | 'home-hero'
  | 'bookings-empty'
  | 'clients-feature'
  | 'services-mascot'
  | (string & {});

interface MonolineCharacterSlotProps {
  slotId: MonolineSlotId;
  imageSrc?: string;
  label?: string;
  size?: number;
  lightSurface?: boolean;
}

export function MonolineCharacterSlot({
  slotId,
  imageSrc,
  label,
  size = 72,
  lightSurface = true,
}: MonolineCharacterSlotProps) {
  const resolvedSrc = imageSrc ?? `/monoline/${slotId}.svg`;
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <div
        data-monoline-slot={slotId}
        style={{
          width: size,
          height: size,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
      >
        <img
          src={resolvedSrc}
          alt={label ?? slotId}
          onError={() => setImgFailed(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            mixBlendMode: lightSurface ? 'multiply' : 'normal',
          }}
        />
      </div>
    );
  }

  return (
    <div
      data-monoline-slot={slotId}
      title={label ?? `Upload /public/monoline/${slotId}.svg`}
      style={{
        width: size,
        height: size,
        borderRadius: 18,
        border: lightSurface
          ? '1.5px dashed rgba(20, 33, 61, 0.28)'
          : '1.5px dashed rgba(255, 255, 255, 0.38)',
        backgroundColor: lightSurface ? 'rgba(235, 243, 252, 0.45)' : 'rgba(255, 255, 255, 0.08)',
        color: lightSurface ? '#1659A8' : '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        flexShrink: 0,
        padding: 6,
      }}
    >
      <DoodleIcon name="sparkle-heart" size={Math.max(18, Math.round(size * 0.36))} boilId="boil" />
      {label ? (
        <span
          style={{
            fontSize: 9.5,
            fontWeight: 600,
            textAlign: 'center',
            lineHeight: 1.15,
            opacity: 0.78,
          }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}
