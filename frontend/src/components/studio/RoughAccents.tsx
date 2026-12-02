import { useEffect, useRef } from 'react';
import rough from 'roughjs';

export function RoughDivider({
  stroke = '#D6D3D1',
  width = 320,
}: {
  stroke?: string;
  width?: number;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.innerHTML = '';
    const rc = rough.svg(svg);
    const line = rc.line(2, 6, width - 2, 6, {
      stroke,
      strokeWidth: 1.4,
      roughness: 1.5,
      bowing: 1.2,
    });
    svg.appendChild(line);
  }, [stroke, width]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} 12`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: 12, display: 'block', opacity: 0.85 }}
      aria-hidden="true"
    />
  );
}

export function RoughBadgeOutline({
  stroke = '#18181B',
  width = 48,
  height = 48,
}: {
  stroke?: string;
  width?: number;
  height?: number;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.innerHTML = '';
    const rc = rough.svg(svg);
    const rect = rc.rectangle(3, 3, width - 6, height - 6, {
      stroke,
      strokeWidth: 1.6,
      roughness: 1.4,
      bowing: 1.1,
    });
    svg.appendChild(rect);
  }, [stroke, width, height]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
}
