import { extent } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { area, curveMonotoneX, line } from 'd3-shape';

interface MiniSparklineProps {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  label?: string;
}

export function MiniSparkline({
  values,
  color = 'var(--wda-blue)',
  width = 120,
  height = 36,
  label = 'Price trend sparkline',
}: MiniSparklineProps) {
  if (values.length < 2) return null;

  const pad = 3;
  const x = scaleLinear().domain([0, values.length - 1]).range([pad, width - pad]);
  const [rawMin, rawMax] = extent(values) as [number, number];
  const span = Math.max(rawMax - rawMin, Math.abs(rawMax) * 0.01, 1e-6);
  const y = scaleLinear()
    .domain([rawMin - span * 0.12, rawMax + span * 0.12])
    .range([height - pad, pad]);

  const pts = values.map((v, i) => ({ x: i, y: v }));
  const linePath =
    line<{ x: number; y: number }>()
      .x((d) => x(d.x))
      .y((d) => y(d.y))
      .curve(curveMonotoneX)(pts) ?? '';

  const areaPath =
    area<{ x: number; y: number }>()
      .x((d) => x(d.x))
      .y0(height - pad)
      .y1((d) => y(d.y))
      .curve(curveMonotoneX)(pts) ?? '';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-9 w-full overflow-visible"
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      <path d={areaPath} fill={color} fillOpacity={0.12} />
      <path d={linePath} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={2.6} fill={color} />
    </svg>
  );
}
