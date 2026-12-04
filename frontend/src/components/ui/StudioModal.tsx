import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import styles from './StudioModal.module.css';

export interface StudioModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerLeading?: ReactNode;
  maxWidth?: number;
  shake?: boolean;
  onSubmit?: (e: FormEvent) => void;
  footer?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
}

export function StudioModal({
  open,
  onClose,
  title,
  subtitle,
  headerLeading,
  maxWidth = 500,
  shake = false,
  onSubmit,
  footer,
  children,
  ariaLabel,
}: StudioModalProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [isPhone, setIsPhone] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsPhone(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = '';
      return;
    }
    triggerRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const card = cardRef.current;
      if (!card) return;
      const firstInput = card.querySelector<HTMLElement>(
        'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
      );
      (firstInput ?? card).focus({ preventScroll: true });
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      triggerRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const handleFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'TEXTAREA'
    ) {
      window.setTimeout(() => {
        target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 120);
    }
  };

  const innerContent = (
    <>
      <div className={styles.sheetBody} onFocusCapture={handleFocusCapture}>
        {children}
      </div>
      {footer ? <div className={styles.sheetFooter}>{footer}</div> : null}
    </>
  );

  const cardMotion = reducedMotion
    ? {}
    : isPhone
      ? {
          initial: { y: '100%' },
          animate: { y: 0 },
          exit: { y: '100%' },
          transition: { type: 'spring' as const, stiffness: 360, damping: 34 },
        }
      : {
          initial: { opacity: 0, y: 18, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 12, scale: 0.98 },
          transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] as const },
        };

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="studio-modal-backdrop"
          className={styles.backdrop}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel ?? title}
        >
          <motion.div
            ref={cardRef}
            tabIndex={-1}
            className={`${styles.sheetCard} ${shake ? styles.shake : ''}`}
            style={{ '--modal-max-w': `${maxWidth}px` } as CSSProperties}
            onClick={(e) => e.stopPropagation()}
            {...cardMotion}
          >
            <div className={styles.sheetHandle} aria-hidden="true" />
            <div className={styles.sheetHeader}>
              <div className={styles.sheetHeaderLeft}>
                {headerLeading}
                <div style={{ minWidth: 0 }}>
                  <h2 className={styles.sheetTitle}>{title}</h2>
                  {subtitle ? <div className={styles.sheetSubtitle}>{subtitle}</div> : null}
                </div>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                aria-label={`Close ${title}`}
              >
                <X size={16} />
              </button>
            </div>

            {onSubmit ? (
              <form className={styles.sheetForm} onSubmit={onSubmit}>
                {innerContent}
              </form>
            ) : (
              <div className={styles.sheetForm}>{innerContent}</div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
