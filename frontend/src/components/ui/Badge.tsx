import type { ReactNode } from 'react';
import styles from './ui.module.css';

export type BadgeTone =
  | 'default'
  | 'sky'
  | 'mint'
  | 'coral'
  | 'butter'
  | 'blush'
  | 'lilac'
  | 'muted';

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

const toneMap: Record<BadgeTone, string> = {
  default: styles.badgeDefault,
  sky: styles.badgeSky,
  mint: styles.badgeMint,
  coral: styles.badgeCoral,
  butter: styles.badgeButter,
  blush: styles.badgeBlush,
  lilac: styles.badgeLilac,
  muted: styles.badgeMuted,
};

export function Badge({ tone = 'default', className = '', children }: BadgeProps) {
  return <span className={`${styles.badge} ${toneMap[tone]} ${className}`.trim()}>{children}</span>;
}
