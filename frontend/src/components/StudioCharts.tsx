import { useEffect, useRef, useState } from 'react';
import rough from 'roughjs';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 1. 56-Tick Animated Hand-Sketched Radial Dial (Strict B&W Monoline)
 */
export function RadialTickDial({
  value,
  max = 100,
  label = 'Readiness',
  showPercent = false,
}: {
  value: number;
  max?: number;
  label?: string;
  showPercent?: boolean;
}) {
  const safeMax = Math.max(1, max);
  const targetRatio = Math.min(1, Math.abs(value) / safeMax);
  const targetTicks = Math.round(targetRatio * 56);
  const isNegative = value < 0;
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
    const duration = 550;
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
        stroke={isActive ? (isNegative ? '#E11D48' : '#111111') : '#D4D4D8'}
        strokeWidth={isActive ? 2.6 : 1.8}
        strokeLinecap="round"
      />
    );
  });

  return (
    <div style={{ position: 'relative', width: 180, height: 168, margin: '0 auto' }}>
      <svg viewBox="0 0 180 168" width={180} height={168} role="img" aria-label={label}>
        <circle
          cx="90"
          cy="90"
          r="54"
          fill="none"
          stroke={isNegative ? '#E11D48' : '#111111'}
          strokeWidth="1.2"
          strokeDasharray="4 4"
          opacity="0.35"
        />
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
            fontSize: showPercent && Math.abs(displayVal) >= 100 ? 32 : 40,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            lineHeight: 1,
            color: isNegative ? '#BE123C' : '#111111',
          }}
        >
          {displayVal}
          {showPercent ? '%' : ''}
        </span>
        <span style={{ fontSize: 11.5, fontWeight: 600, color: '#52525B', marginTop: 4 }}>
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * 2. Hand-Sketched RoughJS Vertical Bar Chart (hachure bars, solid ink peak)
 */
export function StudioRevenueBars({
  data,
}: {
  data: Array<{ label: string; value: number }>;
}) {
  const [mounted, setMounted] = useState(prefersReducedMotion());
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const safeData = data.length > 0 ? data : [{ label: '—', value: 0 }];
  const max = Math.max(...safeData.map((d) => d.value), 1);
  const peakLabel = safeData.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    safeData[0]
  )?.label;
  const isDense = safeData.length > 14;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const w = 420;
    const h = 132;

    // Baseline ink axis
    svg.appendChild(
      rc.line(8, h - 4, w - 8, h - 4, {
        seed: 19,
        roughness: 1.2,
        stroke: '#111111',
        strokeWidth: 1.5,
      })
    );

    const slotW = (w - 24) / safeData.length;
    const barW = Math.min(isDense ? 10 : 28, Math.max(5, slotW * 0.62));

    safeData.forEach((d, idx) => {
      const isPeak = d.label === peakLabel && d.value > 0;
      const ratio = d.value > 0 ? Math.max(0.14, d.value / max) : 0.08;
      const barH = Math.round(ratio * (h - 24));
      const x = 12 + idx * slotW + (slotW - barW) / 2;
      const y = h - 4 - barH;
      svg.appendChild(
        rc.rectangle(x, y, barW, barH, {
          seed: 100 + idx,
          roughness: 1.15,
          stroke: '#111111',
          strokeWidth: 1.4,
          fill: isPeak ? '#0D0D0F' : '#3F3F46',
          fillStyle: isPeak ? 'solid' : 'hachure',
          fillWeight: 1.2,
          hachureGap: 4.5,
        })
      );
    });
  }, [safeData, max, peakLabel, isDense]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', minWidth: 0 }}>
      <div style={{ position: 'relative', height: 146, paddingTop: 14 }}>
        <svg
          ref={svgRef}
          viewBox="0 0 420 132"
          preserveAspectRatio="none"
          width="100%"
          height={132}
          style={{
            transformOrigin: 'bottom',
            transform: mounted ? 'scaleY(1)' : 'scaleY(0.1)',
            transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
            display: 'block',
          }}
        />
        {peakLabel ? (
          <span
            className="tabular"
            style={{
              position: 'absolute',
              top: 0,
              right: 4,
              backgroundColor: '#0D0D0F',
              color: '#FFFFFF',
              fontSize: 10.5,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            Peak ({peakLabel}): ₱{max.toLocaleString()}
          </span>
        ) : null}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${safeData.length}, minmax(0, 1fr))`,
          gap: isDense ? 2 : 6,
          textAlign: 'center',
        }}
      >
        {safeData.map((d, idx) => {
          const showLabel =
            !isDense || idx === 0 || idx === safeData.length - 1 || (idx + 1) % 5 === 0;
          return (
            <span
              key={`${d.label}-${idx}`}
              style={{
                fontSize: isDense ? 10 : 11.5,
                fontWeight: 600,
                color: d.label === peakLabel ? '#111111' : '#52525B',
                whiteSpace: 'nowrap',
              }}
            >
              {showLabel ? d.label : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 3. Hand-Sketched Ink Trend Line Chart (RoughJS)
 */
export function EarningsTrendLine({ values }: { values: number[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pts = values.length > 1 ? values : [0, 0];
  const min = Math.min(0, ...pts);
  const max = Math.max(...pts, 1);
  const span = Math.max(1, max - min);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const w = 360;
    const h = 110;
    const zeroY = h - 14 - ((0 - min) / span) * (h - 28);

    svg.appendChild(
      rc.line(4, zeroY, w - 4, zeroY, {
        seed: 5,
        roughness: 1.0,
        stroke: '#D4D4D8',
        strokeWidth: 1.2,
      })
    );

    const coords: Array<[number, number]> = pts.map((v, i) => [
      8 + (i / (pts.length - 1)) * (w - 16),
      h - 14 - ((v - min) / span) * (h - 28),
    ]);

    const areaPts: Array<[number, number]> = [
      ...coords,
      [coords[coords.length - 1][0], zeroY],
      [coords[0][0], zeroY],
    ];
    svg.appendChild(
      rc.polygon(areaPts, {
        seed: 12,
        roughness: 0.8,
        stroke: 'none',
        fill: '#3F3F46',
        fillStyle: 'hachure',
        hachureGap: 7,
        fillWeight: 0.9,
      })
    );

    svg.appendChild(
      rc.linearPath(coords, {
        seed: 14,
        roughness: 1.25,
        stroke: '#111111',
        strokeWidth: 2.2,
      })
    );

    coords.forEach(([cx, cy], idx) => {
      svg.appendChild(
        rc.circle(cx, cy, 6.5, {
          seed: 40 + idx,
          roughness: 0.9,
          stroke: '#111111',
          strokeWidth: 1.4,
          fill: '#FFFFFF',
          fillStyle: 'solid',
        })
      );
    });
  }, [pts, max]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 360 110"
      width="100%"
      height={110}
      preserveAspectRatio="none"
      aria-hidden="true"
    />
  );
}

/**
 * 4. Hand-Sketched Ring Progress + Ink Dot-Matrix (Supply Adherence)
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
        border: '1.5px solid #111111',
        borderRadius: 16,
        padding: '16px 20px',
        boxShadow: '3px 3px 0 rgba(17, 17, 27, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <svg viewBox="0 0 64 64" width={60} height={60}>
          <circle cx="32" cy="32" r="26" fill="none" stroke="#E4E4E7" strokeWidth="6" />
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="#111111"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ - (circ * pct) / 100}
            transform="rotate(-90 32 32)"
          />
          <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#111111">
            {pct}%
          </text>
        </svg>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#111111' }}>Stock Readiness</div>
          <div className="tabular" style={{ fontSize: 12, color: '#52525B' }}>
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
              borderRadius: 4,
              border: '1.25px solid #111111',
              backgroundColor: !s.isActive ? '#F4F4F5' : s.isLow ? '#FFFFFF' : '#0D0D0F',
              backgroundImage: s.isLow
                ? 'repeating-linear-gradient(45deg, #111111 0, #111111 1.5px, transparent 1.5px, transparent 4px)'
                : 'none',
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * 5. Modern Solid Area Trend Chart (Reports Net Earnings — Smooth Interpolation & Interactive Tooltip)
 */
function buildSmoothCurvePath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(2)} ${p0.y.toFixed(2)}, ${midX.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function ModernTrendChart({
  values,
  dark = false,
  labels,
}: {
  values: number[];
  dark?: boolean;
  labels?: string[];
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const pts = values.length > 1 ? values : [0, 0];
  const min = Math.min(0, ...pts);
  const max = Math.max(...pts, 1);
  const span = Math.max(1, max - min);
  const w = 420;
  const h = 128;
  const padY = 18;
  const zeroY = h - padY - ((0 - min) / span) * (h - padY * 2);

  const coords = pts.map((v, i) => ({
    x: 16 + (i / (pts.length - 1)) * (w - 32),
    y: h - padY - ((v - min) / span) * (h - padY * 2),
    val: v,
    label: labels?.[i] ?? `Day ${i + 1}`,
  }));

  const linePath = buildSmoothCurvePath(coords);
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${zeroY.toFixed(2)} L ${coords[0].x.toFixed(2)} ${zeroY.toFixed(2)} Z`;
  const activePt = activeIdx !== null ? coords[activeIdx] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
      {activePt ? (
        <div
          className="tabular"
          style={{
            alignSelf: 'flex-end',
            padding: '4px 10px',
            borderRadius: 999,
            background: dark ? 'rgba(255,255,255,0.14)' : '#F5F3FF',
            border: dark ? '1px solid rgba(196,181,253,0.4)' : '1px solid #DDD6FE',
            color: dark ? '#FFFFFF' : '#0B101B',
            fontSize: 11.5,
            fontWeight: 600,
          }}
        >
          {activePt.label}: {activePt.val < 0 ? `−₱${Math.abs(activePt.val).toLocaleString()}` : `₱${activePt.val.toLocaleString()}`}
        </div>
      ) : null}

      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height={128}
        preserveAspectRatio="none"
        role="img"
        aria-label="Net earnings financial performance trend"
      >
        <defs>
          <linearGradient id={dark ? 'modernTrendAreaDark' : 'modernTrendAreaGrad'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={dark ? '#C4B5FD' : '#111111'} stopOpacity={dark ? 0.28 : 0.18} />
            <stop offset="100%" stopColor={dark ? '#C4B5FD' : '#111111'} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <line
          x1={10}
          y1={zeroY}
          x2={w - 10}
          y2={zeroY}
          stroke={dark ? 'rgba(255, 255, 255, 0.28)' : '#E4E7EC'}
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <path d={areaPath} fill={`url(#${dark ? 'modernTrendAreaDark' : 'modernTrendAreaGrad'})`} />
        <path
          d={linePath}
          fill="none"
          stroke={dark ? '#C4B5FD' : '#111111'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'd 380ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
        {coords.map((p, i) => {
          const isHovered = activeIdx === i;
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={isHovered ? 6 : 4.2}
              fill="#FFFFFF"
              stroke={p.val < 0 ? '#FB7185' : dark ? '#A78BFA' : '#111111'}
              strokeWidth={isHovered ? 2.8 : 2.2}
              style={{ cursor: 'pointer', transition: 'r 150ms ease' }}
              onMouseEnter={() => setActiveIdx(i)}
              onMouseLeave={() => setActiveIdx(null)}
              onClick={() => setActiveIdx((cur) => (cur === i ? null : i))}
            />
          );
        })}
      </svg>
      {labels && labels.length === pts.length ? (
        <div
          className="tabular"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 10.5,
            color: dark ? 'rgba(255,255,255,0.68)' : '#667085',
            padding: '0 6px',
          }}
        >
          {labels.map((lbl, idx) => (
            <span key={idx}>{lbl}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * 6. Modern Solid Rounded Bar Chart (Reports Busiest Studio Days — Grid Guides & Interactive Tooltip)
 */
export function ModernDayBarChart({ data }: { data: Array<{ label: string; value: number }> }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  let peakIdx = 0;
  data.forEach((d, idx) => {
    if (d.value > (data[peakIdx]?.value ?? 0)) peakIdx = idx;
  });
  const peak = data[peakIdx];
  const activeIdx = hoverIdx ?? (peak && peak.value > 0 ? peakIdx : null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: '#667085' }}>Collected revenue by weekday</span>
        {activeIdx !== null && data[activeIdx] ? (
          <span
            className="tabular"
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              background: 'var(--dark-card-gradient)',
              color: '#FFFFFF',
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            {activeIdx === peakIdx && data[activeIdx].value > 0 ? 'Peak ' : ''}
            {data[activeIdx].label}: ₱{data[activeIdx].value.toLocaleString()}
          </span>
        ) : (
          <span style={{ fontSize: 11.5, color: '#667085' }}>No revenue in period</span>
        )}
      </div>

      <div style={{ position: 'relative', height: 158, paddingTop: 12 }}>
        {/* Lightweight horizontal grid guides */}
        {[25, 50, 75].map((pct) => (
          <div
            key={pct}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: `calc(${pct * 0.78}% + 24px)`,
              borderTop: '1px dashed #ECEEF2',
              pointerEvents: 'none',
            }}
          />
        ))}

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'grid',
            gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
            gap: 8,
            alignItems: 'end',
            height: '100%',
          }}
        >
          {data.map((d, idx) => {
            const isPeak = idx === peakIdx && d.value > 0;
            const isActive = idx === hoverIdx;
            const pct = d.value > 0 ? Math.max(14, Math.round((d.value / maxVal) * 100)) : 4;
            return (
              <button
                key={d.label}
                type="button"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                onClick={() => setHoverIdx((cur) => (cur === idx ? null : idx))}
                aria-label={`${d.label}: ₱${d.value.toLocaleString()}`}
                style={{
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  height: '100%',
                  gap: 8,
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    maxWidth: 34,
                    minWidth: 16,
                    height: d.value > 0 ? `${Math.round(pct * 0.82)}%` : '5px',
                    borderRadius: d.value > 0 ? 10 : 999,
                    background: isPeak
                      ? 'var(--dark-card-gradient)'
                      : d.value > 0
                        ? isActive
                          ? '#C4B5FD'
                          : '#DDD6FE'
                        : '#E4E7EC',
                    boxShadow: isPeak ? '0 8px 16px -6px rgba(11, 16, 27, 0.28)' : 'none',
                    transition: 'height 380ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease',
                  }}
                />
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: isPeak || isActive ? 700 : 500,
                    color: isPeak || isActive ? '#0B101B' : '#667085',
                  }}
                >
                  {d.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

