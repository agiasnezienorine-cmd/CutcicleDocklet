import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './StudioDatePicker.module.css';

interface StudioDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  ariaLabel?: string;
  required?: boolean;
  min?: string;
  max?: string;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toIso(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function StudioDatePicker({
  value,
  onChange,
  ariaLabel = 'Date',
  required = false,
  min,
  max,
}: StudioDatePickerProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const initialDate = useMemo(() => {
    const parsed = value ? new Date(`${value}T12:00:00`) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [value]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    if (open) {
      setViewYear(initialDate.getFullYear());
      setViewMonth(initialDate.getMonth());
    }
  }, [open, initialDate]);

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const el = anchorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popW = Math.min(288, window.innerWidth - 24);
      const popH = 310;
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
      if (
        anchorRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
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

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(viewYear, viewMonth, 1 - startOffset);
    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + idx);
      return {
        iso: toIso(d),
        day: d.getDate(),
        inMonth: d.getMonth() === viewMonth,
      };
    });
  }, [viewYear, viewMonth]);

  const todayIso = toIso(new Date());

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div className={styles.wrap} ref={anchorRef}>
      <div className={styles.controlBox}>
        <input
          type="date"
          aria-label={ariaLabel}
          className={styles.nativeInput}
          value={value}
          min={min}
          max={max}
          required={required}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
        />
        <button
          type="button"
          className={styles.triggerBtn}
          aria-label="Open mini calendar"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Calendar size={14} strokeWidth={1.8} />
        </button>
      </div>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              className={styles.popover}
              style={{ top: coords.top, left: coords.left }}
              role="dialog"
              aria-label={`${ariaLabel} calendar`}
            >
              <div className={styles.calHeader}>
                <span className={styles.calMonthTitle}>
                  {MONTHS[viewMonth]} {viewYear}
                </span>
                <div className={styles.navBtns}>
                  <button
                    type="button"
                    className={styles.navBtn}
                    aria-label="Previous month"
                    onClick={() => shiftMonth(-1)}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className={styles.navBtn}
                    aria-label="Next month"
                    onClick={() => shiftMonth(1)}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              <div className={styles.weekdays} aria-hidden="true">
                {WEEKDAYS.map((w, i) => (
                  <span key={`${w}-${i}`}>{w}</span>
                ))}
              </div>

              <div className={styles.daysGrid}>
                {calendarCells.map((cell) => {
                  const isSelected = cell.iso === value;
                  const isToday = cell.iso === todayIso;
                  const disabled =
                    (Boolean(min) && cell.iso < (min ?? '')) ||
                    (Boolean(max) && cell.iso > (max ?? ''));
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={disabled}
                      className={`${styles.dayCell} ${!cell.inMonth ? styles.dayMuted : ''} ${
                        isToday ? styles.dayToday : ''
                      } ${isSelected ? styles.daySelected : ''}`}
                      onClick={() => {
                        onChange(cell.iso);
                        setOpen(false);
                      }}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              <div className={styles.calFooter}>
                <button
                  type="button"
                  className={styles.todayBtn}
                  onClick={() => {
                    onChange(todayIso);
                    setOpen(false);
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={styles.todayBtn}
                  onClick={() => setOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
