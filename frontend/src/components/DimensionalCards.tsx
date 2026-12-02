import type { ReactNode } from 'react';
import styles from './DimensionalCards.module.css';

export type FolderTone = 'amber' | 'coral' | 'indigo';

export function FolderCard({
  tone,
  tabTitle,
  tabSubtitle,
  actionLabel,
  onAction,
  children,
}: {
  tone: FolderTone;
  tabTitle: string;
  tabSubtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
}) {
  const toneClass =
    tone === 'coral'
      ? styles.folderCoral
      : tone === 'indigo'
        ? styles.folderIndigo
        : styles.folderAmber;

  return (
    <section className={styles.folderOuter}>
      <div className={`${styles.folderTab} ${toneClass}`}>
        <div>
          <div className={styles.folderTabTitle}>{tabTitle}</div>
          {tabSubtitle ? <div className={styles.folderTabSub}>{tabSubtitle}</div> : null}
        </div>
        {actionLabel && onAction ? (
          <button type="button" className={styles.folderActionPill} onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </div>
      <div className={styles.folderInner}>{children}</div>
    </section>
  );
}

export type NotchTone = 'obsidian' | 'mint' | 'amber' | 'indigo';

export function NotchedCard({
  icon,
  tone = 'obsidian',
  children,
}: {
  icon: ReactNode;
  tone?: NotchTone;
  children: ReactNode;
}) {
  const badgeClass =
    tone === 'mint'
      ? styles.notchBadgeMint
      : tone === 'amber'
        ? styles.notchBadgeAmber
        : tone === 'indigo'
          ? styles.notchBadgeIndigo
          : '';

  return (
    <div className={styles.notchedWrap}>
      <div className={styles.notchCutout} aria-hidden="true">
        <div className={`${styles.notchBadge} ${badgeClass}`}>{icon}</div>
      </div>
      {children}
    </div>
  );
}

export function WalletCard({
  title,
  eyebrow,
  totalAmount,
  leftLabel,
  rightLabel,
}: {
  title: string;
  eyebrow: string;
  totalAmount: string;
  leftLabel: string;
  rightLabel: string;
}) {
  return (
    <section className={styles.walletOuter}>
      <div className={styles.walletInnerEdge}>
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '-0.01em' }}>{title}</span>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', fontVariantNumeric: 'tabular-nums' }}>
          {eyebrow}
        </span>
      </div>
      <div className={styles.walletPocket}>
        <div className={styles.walletPocketNotch} aria-hidden="true" />
        <span className={styles.walletLabel}>Studio Collected</span>
        <div className={styles.walletAmount}>{totalAmount}</div>
        <div className={styles.walletSplit}>
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      </div>
    </section>
  );
}
