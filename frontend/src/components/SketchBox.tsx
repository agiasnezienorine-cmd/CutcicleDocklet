import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import rough from 'roughjs';

export type SketchVariant = 'box' | 'folder' | 'receipt' | 'pill' | 'dark';

interface SketchBoxProps {
  children: ReactNode;
  variant?: SketchVariant;
  tabLabel?: string;
  seed?: number;
  roughness?: number;
  fill?: string;
  stroke?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Reusable hand-drawn ink-sketch container powered by roughjs.
 * Renders a deterministic SVG ink border behind children without touching interactive buttons.
 */
export function SketchBox({
  children,
  variant = 'box',
  tabLabel,
  seed = 42,
  roughness = 1.1,
  fill,
  stroke,
  className,
  style,
}: SketchBoxProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const isDark = variant === 'dark';
  const resolvedStroke = stroke ?? (isDark ? '#0D0D0F' : '#111111');
  const resolvedBg = fill ?? (isDark ? '#0D0D0F' : '#FFFFFF');

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    if (!wrap || !svg) return;

    const draw = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(20, Math.round(rect.width));
      const h = Math.max(20, Math.round(rect.height));

      while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
      }
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

      const rc = rough.svg(svg);
      const pad = 2;
      const bw = w - pad * 2;
      const bh = h - pad * 2;

      if (variant === 'folder') {
        const estLabelW = tabLabel ? tabLabel.length * 7.8 + 38 : 110;
        const tabW = Math.min(bw - 18, Math.max(110, estLabelW));
        const tabH = 16;
        const path = [
          `M ${pad} ${pad + tabH}`,
          `L ${pad + 10} ${pad}`,
          `L ${pad + tabW - 10} ${pad}`,
          `L ${pad + tabW} ${pad + tabH}`,
          `L ${w - pad} ${pad + tabH}`,
          `L ${w - pad} ${h - pad}`,
          `L ${pad} ${h - pad}`,
          'Z',
        ].join(' ');
        svg.appendChild(
          rc.path(path, {
            seed,
            roughness,
            bowing: 1.1,
            stroke: resolvedStroke,
            strokeWidth: 1.6,
            fill: resolvedBg,
            fillStyle: 'solid',
          })
        );
      } else if (variant === 'receipt') {
        const teeth = Math.max(8, Math.floor(bw / 16));
        const step = bw / teeth;
        const pts: string[] = [`M ${pad} ${pad}`, `L ${w - pad} ${pad}`, `L ${w - pad} ${h - 8}`];
        for (let i = teeth; i >= 1; i--) {
          const xMid = pad + (i - 0.5) * step;
          const xLeft = pad + (i - 1) * step;
          pts.push(`L ${xMid.toFixed(1)} ${h - 2}`);
          pts.push(`L ${xLeft.toFixed(1)} ${h - 8}`);
        }
        pts.push('Z');
        svg.appendChild(
          rc.path(pts.join(' '), {
            seed,
            roughness,
            bowing: 1.0,
            stroke: resolvedStroke,
            strokeWidth: 1.6,
            fill: resolvedBg,
            fillStyle: 'solid',
          })
        );
      } else if (variant === 'pill') {
        const r = Math.min(24, bh / 2);
        const path = [
          `M ${pad + r} ${pad}`,
          `L ${w - pad - r} ${pad}`,
          `Q ${w - pad} ${pad} ${w - pad} ${pad + r}`,
          `L ${w - pad} ${h - pad - r}`,
          `Q ${w - pad} ${h - pad} ${w - pad - r} ${h - pad}`,
          `L ${pad + r} ${h - pad}`,
          `Q ${pad} ${h - pad} ${pad} ${h - pad - r}`,
          `L ${pad} ${pad + r}`,
          `Q ${pad} ${pad} ${pad + r} ${pad}`,
          'Z',
        ].join(' ');
        svg.appendChild(
          rc.path(path, {
            seed,
            roughness: Math.min(roughness, 1.0),
            stroke: resolvedStroke,
            strokeWidth: 1.5,
            fill: resolvedBg,
            fillStyle: 'solid',
          })
        );
      } else {
        svg.appendChild(
          rc.rectangle(pad, pad, bw, bh, {
            seed,
            roughness,
            bowing: 1.2,
            stroke: resolvedStroke,
            strokeWidth: isDark ? 1.5 : 1.65,
            fill: resolvedBg,
            fillStyle: 'solid',
          })
        );
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [variant, tabLabel, seed, roughness, resolvedStroke, resolvedBg, isDark]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        position: 'relative',
        minWidth: 0,
        boxSizing: 'border-box',
        padding: variant === 'folder' ? '26px 20px 18px' : '18px 20px',
        color: isDark ? '#FFFFFF' : '#111111',
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          overflow: 'visible',
          zIndex: 0,
        }}
      />
      {variant === 'folder' && tabLabel ? (
        <span
          style={{
            position: 'absolute',
            top: 4,
            left: 16,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            color: '#111111',
            maxWidth: 'calc(100% - 36px)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          {tabLabel}
        </span>
      ) : null}
      <div style={{ position: 'relative', zIndex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

/**
 * Hand-sketched horizontal divider line using roughjs.
 */
export function SketchDivider({
  seed = 7,
  stroke = '#B8B5AE',
  opacity = 0.75,
  style,
}: {
  seed?: number;
  stroke?: string;
  opacity?: number;
  style?: CSSProperties;
}) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.line(2, 5, 398, 5, {
        seed,
        roughness: 1.4,
        bowing: 1.5,
        stroke,
        strokeWidth: 1.4,
      })
    );
  }, [seed, stroke]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ width: '100%', height: 10, display: 'block', opacity, ...style }}
    />
  );
}
