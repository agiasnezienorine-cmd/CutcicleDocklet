import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Clock } from '@phosphor-icons/react';
import styles from './StudioTimePicker.module.css';

interface StudioTimePickerProps {
  value: string; // HH:mm (24h)
  onChange: (hhmm: string) => void;
  ariaLabel?: string;
  required?: boolean;
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES_STEP = Array.from({ length: 12 }, (_, i) => i * 5);

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function parse24h(hhmm: string): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  const [hStr, mStr] = hhmm.split(':');
  const h24 = Number(hStr);
  const m = Number(mStr);
  const safeH = Number.isFinite(h24) ? Math.max(0, Math.min(23, h24)) : 10;
  const safeM = Number.isFinite(m) ? Math.max(0, Math.min(59, m)) : 0;
  const period: 'AM' | 'PM' = safeH >= 12 ? 'PM' : 'AM';
  const hour12 = safeH % 12 === 0 ? 12 : safeH % 12;
  return { hour12, minute: safeM, period };
}

function to24h(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${pad(h24)}:${pad(minute)}`;
}

function normalizeManualTime(raw: string): string | null {
  const trimmed = raw.trim().toUpperCase();
  const match24 = trimmed.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (match24) {
    return `${pad(Number(match24[1]))}:${pad(Number(match24[2]))}`;
  }
  const match12 = trimmed.match(/^(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)$/);
  if (match12) {
    return to24h(Number(match12[1]), Number(match12[2]), match12[3] as 'AM' | 'PM');
  }
  return null;
}

export function StudioTimePicker({
  value,
  onChange,
  ariaLabel = 'Start Time',
  required = false,
}: StudioTimePickerProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const parsed = useMemo(() => parse24h(value || '10:00'), [value]);

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const el = anchorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popW = Math.min(276, window.innerWidth - 24);
      const popH = 276;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const top =
        spaceBelow >= popH || rect.top < popH
          ? Math.min(rect.bottom + 6, window.innerHeight - popH - 12)
          : Math.max(12, rect.top - popH - 6);
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
      setCoords({ top, left });
    };
    updatePosition();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (anchorRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  return (
    <div className={styles.wrap} ref={anchorRef}>
      <div className={styles.controlBox}>
        <input
          type="text"
          inputMode="numeric"
          aria-label={ariaLabel}
          className={styles.nativeInput}
          value={draft}
          placeholder="HH:MM (e.g. 14:25)"
          required={required}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const normalized = normalizeManualTime(next);
            if (normalized) onChange(normalized);
          }}
          onBlur={() => {
            const normalized = normalizeManualTime(draft);
            if (normalized) {
              setDraft(normalized);
              onChange(normalized);
            } else {
              setDraft(value);
            }
          }}
        />
        <span className={styles.periodHint}>
          {parsed.hour12}:{pad(parsed.minute)} {parsed.period}
        </span>
        <button
          type="button"
          className={styles.triggerBtn}
          aria-label="Open time wheel"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Clock size={16} weight="duotone" aria-hidden="true" />
        </button>
      </div>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <>
              {isMobile ? (
                <div className={styles.mobileSheetBackdrop} onClick={() => setOpen(false)} />
              ) : null}
              <div
                ref={popoverRef}
                className={`${styles.popover} ${isMobile ? styles.popoverSheet : ''}`}
                style={isMobile ? undefined : { top: coords.top, left: coords.left }}
                role="dialog"
                aria-label="Time wheel picker"
              >
                <div className={styles.wheelHeader}>
                  <span>Select Time</span>
                  <span className="tabular" style={{ fontSize: 12, color: 'var(--accent-lavender)' }}>
                    {parsed.hour12}:{pad(parsed.minute)} {parsed.period}
                  </span>
                </div>

                <div className={styles.wheelsGrid}>
                  <div className={styles.wheelCol} aria-label="Hour">
                    {HOURS_12.map((h) => (
                      <button
                        key={h}
                        type="button"
                        className={`${styles.wheelItem} ${parsed.hour12 === h ? styles.wheelItemActive : ''}`}
                        onClick={() => onChange(to24h(h, parsed.minute, parsed.period))}
                      >
                        {pad(h)}
                      </button>
                    ))}
                  </div>

                  <div className={styles.wheelCol} aria-label="Minute">
                    {MINUTES_STEP.map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`${styles.wheelItem} ${parsed.minute === m ? styles.wheelItemActive : ''}`}
                        onClick={() => onChange(to24h(parsed.hour12, m, parsed.period))}
                      >
                        {pad(m)}
                      </button>
                    ))}
                  </div>

                  <div className={styles.wheelCol} aria-label="AM or PM">
                    {(['AM', 'PM'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`${styles.wheelItem} ${parsed.period === p ? styles.wheelItemActive : ''}`}
                        onClick={() => onChange(to24h(parsed.hour12, parsed.minute, p))}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="button" className={styles.doneBtn} onClick={() => setOpen(false)}>
                  Done
                </button>
              </div>
            </>,
            document.body
          )
        : null}
    </div>
  );
}
