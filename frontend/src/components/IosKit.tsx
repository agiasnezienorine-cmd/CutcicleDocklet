import { useState } from 'react';
import styles from './IosKit.module.css';

export function EmbossedNeedleGauge({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label?: string;
}) {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const angleDeg = -90 + ratio * 180;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg viewBox="0 0 140 84" width={136} height={80} aria-label={label ?? 'Capacity gauge'}>
        <defs>
          <linearGradient id="embossArc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#272D3D" />
            <stop offset="100%" stopColor="#0B101B" />
          </linearGradient>
        </defs>
        <path
          d="M 18 72 A 52 52 0 0 1 122 72"
          fill="none"
          stroke="#EAECF0"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 18 72 A 52 52 0 0 1 122 72"
          fill="none"
          stroke="url(#embossArc)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray="163.4"
          strokeDashoffset={163.4 - 163.4 * ratio}
        />
        <g transform={`translate(70, 72) rotate(${angleDeg})`}>
          <path d="M -3 0 L 0 -42 L 3 0 Z" fill="#0B101B" />
          <circle cx="0" cy="0" r="5" fill="#0B101B" />
        </g>
        <text x="16" y="83" fontSize="10" fill="#667085" fontWeight="600">
          0
        </text>
        <text x="70" y="83" textAnchor="middle" fontSize="11" fill="#0B101B" fontWeight="700">
          {value}
        </text>
        <text x="122" y="83" textAnchor="end" fontSize="10" fill="#667085" fontWeight="600">
          {safeMax}
        </text>
      </svg>
    </div>
  );
}

export function AreaWaveSparkline({ values }: { values: number[] }) {
  const pts = values.length > 1 ? values : [10, 20, 15, 28, 22, 34, 30];
  const max = Math.max(...pts, 1);
  const w = 160;
  const h = 48;
  const coords = pts.map((v, i) => ({
    x: (i / (pts.length - 1)) * w,
    y: h - Math.max(6, (v / max) * (h - 8)),
  }));
  const line = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={48} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B101B" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0B101B" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#waveFill)" />
      <path d={line} fill="none" stroke="#0B101B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function DurationStatusPill({
  label,
  chip,
  tone = 'dark',
}: {
  label: string;
  chip: string;
  tone?: 'dark' | 'light';
}) {
  return (
    <span className={tone === 'dark' ? styles.chipDark : styles.chipLight}>
      <span>{label}</span>
      <span
        style={{
          padding: '1px 6px',
          borderRadius: 999,
          backgroundColor: tone === 'dark' ? '#FFFFFF' : '#0B101B',
          color: tone === 'dark' ? '#0B101B' : '#FFFFFF',
          fontSize: 10,
          fontWeight: 700,
        }}
      >
        {chip}
      </span>
    </span>
  );
}

export function StackedOwnerCard({ name, role }: { name: string; role: string }) {
  return (
    <div className={styles.ownerBacking}>
      <div className={styles.ownerCard}>
        <div className={styles.ownerAvatar}>
          CF
          <span className={styles.ownerLiveDot} />
        </div>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0B101B', lineHeight: 1.2 }}>
            {name}
          </div>
          <div style={{ fontSize: 11, color: '#667085' }}>{role}</div>
        </div>
      </div>
    </div>
  );
}

export function DarkRangeCalendar({
  monthLabel = 'December 2026',
  initialStart = 1,
  initialEnd = 5,
}: {
  monthLabel?: string;
  initialStart?: number;
  initialEnd?: number;
}) {
  const [rangeStart, setRangeStart] = useState(initialStart);
  const [rangeEnd, setRangeEnd] = useState(initialEnd);

  const handleDayClick = (day: number) => {
    if (day < rangeStart || rangeStart !== rangeEnd) {
      setRangeStart(day);
      setRangeEnd(day);
    } else {
      setRangeEnd(day);
    }
  };

  return (
    <div className={styles.darkCal}>
      <div className={styles.darkCalHead}>
        <span>{monthLabel}</span>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', fontVariantNumeric: 'tabular-nums' }}>
          Dec {rangeStart} – {rangeEnd}
        </span>
      </div>
      <div className={styles.darkCalGrid}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', paddingBottom: 4 }}>
            {d}
          </span>
        ))}
        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
          const inRange = day >= rangeStart && day <= rangeEnd;
          const isStart = day === rangeStart;
          const isEnd = day === rangeEnd;
          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDayClick(day)}
              className={`${styles.darkCalDay} ${inRange ? styles.darkCalInRange : ''} ${
                isStart ? styles.darkCalStart : ''
              } ${isEnd ? styles.darkCalEnd : ''}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
