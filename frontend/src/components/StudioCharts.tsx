import { useEffect, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 1. 56-Tick Animated Radial Dial (300-degree sweep, gap at bottom)
 */
export function RadialTickDial({
  value,
  max = 100,
  label = 'Readiness',
}: {
  value: number;
  max?: number;
  label?: string;
}) {
  const safeMax = Math.max(1, max);
  const targetRatio = Math.min(1, Math.max(0, value / safeMax));
  const targetTicks = Math.round(targetRatio * 56);
  const [activeTicks, setActiveTicks] = useState(prefersReducedMotion() ? targetTicks : 0);
  const [displayVal, setDisplayVal] = useState(prefersReducedMotion() ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setActiveTicks(targetTicks);
      setDisplayVal(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1000;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setActiveTicks(Math.round(targetTicks * eased));
      setDisplayVal(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [targetTicks, value]);

  const ticks = Array.from({ length: 56 }, (_, i) => {
    const a = ((-240 + (i / 55) * 300) * Math.PI) / 180;
    const r1 = 62;
    const r2 = 74;
    const x1 = 90 + Math.cos(a) * r1;
    const y1 = 90 + Math.sin(a) * r1;
    const x2 = 90 + Math.cos(a) * r2;
    const y2 = 90 + Math.sin(a) * r2;
    const isActive = i < activeTicks;
    return (
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isActive ? '#E63935' : '#E5E7EB'}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    );
  });

  return (
    <div style={{ position: 'relative', width: 180, height: 168, margin: '0 auto' }}>
      <svg viewBox="0 0 180 168" width={180} height={168} role="img" aria-label={label}>
        {ticks}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 8,
        }}
      >
        <span
          className="tabular"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 42,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            lineHeight: 1,
            color: '#141518',
          }}
        >
          {displayVal}
        </span>
        <span style={{ fontSize: 11.5, fontWeight: 500, color: '#6B7280', marginTop: 4 }}>
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * 2. Animated Vertical Bar Chart (40ms stagger, #E63935 peak bar)
 */
export function StudioRevenueBars({
  data,
}: {
  data: Array<{ label: string; value: number }>;
}) {
  const [mounted, setMounted] = useState(prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const max = Math.max(...data.map((d) => d.value), 1);
  const peakLabel = data.reduce((best, cur) => (cur.value > best.value ? cur : best), data[0])?.label;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
        gap: 10,
        alignItems: 'end',
        height: 170,
        paddingTop: 26,
      }}
    >
      {data.map((d, idx) => {
        const isPeak = d.label === peakLabel;
        const pct = Math.max(18, Math.round((d.value / max) * 100));
        return (
          <div
            key={d.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              height: '100%',
              gap: 8,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: 34,
                height: `${pct}%`,
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              {isPeak ? (
                <span
                  className="tabular"
                  style={{
                    position: 'absolute',
                    top: -24,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#141518',
                    color: '#FFFFFF',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                  }}
                >
                  ₱{d.value.toLocaleString()}
                </span>
              ) : null}
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 8,
                  backgroundColor: isPeak ? '#E63935' : '#E5E7EB',
                  transformOrigin: 'bottom',
                  transform: mounted ? 'scaleY(1)' : 'scaleY(0)',
                  transition: `transform 420ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 40}ms`,
                }}
              />
            </div>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: '#6B7280' }}>{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * 3. Animated Smooth Area Line Chart (stroke-dashoffset draw-in)
 */
export function EarningsTrendLine({ values }: { values: number[] }) {
  const [drawn, setDrawn] = useState(prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const pts = values.length > 1 ? values : [350, 500, 450, 700, 620, 880];
  const max = Math.max(...pts, 1);
  const w = 360;
  const h = 110;
  const coords = pts.map((v, i) => ({
    x: (i / (pts.length - 1)) * w,
    y: h - 10 - (v / max) * (h - 24),
  }));
  const dLine = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const dArea = `${dLine} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={110} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="coralArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E63935" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#E63935" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={dArea} fill="url(#coralArea)" />
      <path
        d={dLine}
        fill="none"
        stroke="#E63935"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={600}
        strokeDashoffset={drawn ? 0 : 600}
        style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.16, 1, 0.3, 1)' }}
      />
    </svg>
  );
}

/**
 * 4. Ring Progress + Dot-Matrix Grid (Supply Adherence)
 */
export function SupplyAdherenceCard({
  supplies,
}: {
  supplies: Array<{ id: number; name: string; isActive: boolean; isLow: boolean }>;
}) {
  const activeCount = supplies.filter((s) => s.isActive).length;
  const healthyCount = supplies.filter((s) => s.isActive && !s.isLow).length;
  const pct = activeCount > 0 ? Math.round((healthyCount / activeCount) * 100) : 100;
  const circ = 2 * Math.PI * 26;

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #ECEEF2',
        borderRadius: 22,
        padding: '18px 22px',
        boxShadow: '0 2px 10px rgba(17, 19, 21, 0.03)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <svg viewBox="0 0 64 64" width={60} height={60}>
          <circle cx="32" cy="32" r="26" fill="none" stroke="#E5E7EB" strokeWidth="6" />
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="#E63935"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ - (circ * pct) / 100}
            transform="rotate(-90 32 32)"
          />
          <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#141518">
            {pct}%
          </text>
        </svg>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#141518' }}>Stock Readiness</div>
          <div className="tabular" style={{ fontSize: 12, color: '#6B7280' }}>
            {healthyCount} of {activeCount} active supplies healthy
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {supplies.map((s) => (
          <span
            key={s.id}
            title={s.name}
            style={{
              width: 18,
              height: 18,
              borderRadius: 5,
              backgroundColor: !s.isActive ? '#E5E7EB' : s.isLow ? '#E63935' : '#141518',
            }}
          />
        ))}
      </div>
    </div>
  );
}
