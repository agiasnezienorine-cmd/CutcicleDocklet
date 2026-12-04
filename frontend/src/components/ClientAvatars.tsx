import type { CSSProperties } from 'react';
import { CHARACTER_ASSETS } from '../assets/characterAssets';

interface ClientDoodleAvatarProps {
  customerId: number;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Deterministic borderless monoline character avatar sliced from the canonical
 * character sheets registered in CHARACTER_ASSETS.
 */
export function ClientDoodleAvatar({
  customerId,
  size = 46,
  className,
  style,
}: ClientDoodleAvatarProps) {
  const { clientSheetInk, clientSheetMaroon } = CHARACTER_ASSETS;
  const totalCount = clientSheetInk.count + clientSheetMaroon.count;
  const idx = Math.abs(customerId - 1) % totalCount;
  const useInkSheet = idx < clientSheetInk.count;
  const sheet = useInkSheet ? clientSheetInk : clientSheetMaroon;

  const cellIndex = useInkSheet ? idx : idx - clientSheetInk.count;
  const { cols, rows, src: sheetUrl } = sheet;

  const col = cellIndex % cols;
  const row = Math.floor(cellIndex / cols);
  const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
  const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;

  return (
    <span
      role="img"
      aria-label={`Client character ${customerId}`}
      className={className}
      style={{
        width: size,
        height: size,
        display: 'inline-block',
        flexShrink: 0,
        border: 'none',
        boxShadow: 'none',
        backgroundColor: 'transparent',
        backgroundImage: `url("${sheetUrl}")`,
        backgroundSize: `${cols * 100}% ${rows * 100}%`,
        backgroundPosition: `${posX}% ${posY}%`,
        backgroundRepeat: 'no-repeat',
        ...style,
      }}
    />
  );
}
