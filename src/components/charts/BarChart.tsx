'use client';

import { useMemo, useState } from 'react';
import { max, min } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import type { BarDatum } from '@/lib/types';
import { ChartTooltip } from './ChartTooltip';
import { useContainerWidth } from './useContainerWidth';

interface BarChartProps {
  data: BarDatum[];
  height?: number;
  yFormat?: 'currency' | 'percent' | 'number';
  unitSuffix?: string;
  ariaLabel?: string;
}

function fmt(v: number, preset: 'currency' | 'percent' | 'number', suffix = ''): string {
  if (preset === 'currency') {
    return `${v < 0 ? '-' : ''}$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Math.abs(v))}${suffix}`;
  }
  if (preset === 'percent') return `${v.toFixed(1)}%`;
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(v)}${suffix}`;
}

export function BarChart({
  data,
  height = 250,
  yFormat = 'number',
  unitSuffix = '',
  ariaLabel = 'Interactive D3 bar chart',
}: BarChartProps) {
  const { ref, width } = useContainerWidth(560);
  const [hovered, setHovered] = useState<{ datum: BarDatum; x: number; y: number } | null>(null);

  const isMobile = width < 440;
  const margin = { top: 14, right: 16, bottom: 34, left: isMobile ? 48 : 62 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  const { xScale, yScale, yTicks, zeroY } = useMemo(() => {
    const vals = data.map((d) => d.value);
    const minVal = Math.min(0, min(vals) ?? 0);
    const maxVal = Math.max(0, max(vals) ?? 1);
    const span = Math.max(maxVal - minVal, 1);
    const xS = scaleBand<string>().domain(data.map((d) => d.label)).range([0, innerW]).padding(0.28);
    const yS = scaleLinear()
      .domain([minVal < 0 ? minVal - span * 0.08 : 0, maxVal + span * 0.1])
      .nice(5)
      .range([innerH, 0]);
    return { xScale: xS, yScale: yS, yTicks: yS.ticks(5), zeroY: yS(0) };
  }, [data, innerW, innerH]);

  return (
    <div ref={ref} className="relative w-full">
      <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block overflow-visible">
        <g transform={`translate(${margin.left},${margin.top})`}>
          {yTicks.map((t) => (
            <g key={t} transform={`translate(0,${yScale(t)})`}>
              <line x1={0} x2={innerW} stroke="var(--chart-grid)" strokeWidth={1} />
              <text x={-8} dy="0.32em" textAnchor="end" fontSize={10.5} fill="var(--chart-text)" className="font-mono tabular-nums">
                {fmt(t, yFormat, unitSuffix)}
              </text>
            </g>
          ))}

          <line x1={0} x2={innerW} y1={zeroY} y2={zeroY} stroke="var(--chart-axis)" strokeWidth={1.2} />

          {data.map((d) => {
            const x = xScale(d.label) ?? 0;
            const bw = xScale.bandwidth();
            const valY = yScale(d.value);
            const y = d.value >= 0 ? valY : zeroY;
            const h = Math.max(1.5, Math.abs(zeroY - valY));
            const color = d.color ?? (d.value >= 0 ? 'var(--wda-blue)' : 'var(--negative)');

            return (
              <g key={d.label}>
                <rect
                  x={x}
                  y={y}
                  width={bw}
                  height={h}
                  rx={2.5}
                  fill={color}
                  fillOpacity={hovered?.datum.label === d.label ? 1 : 0.88}
                  onMouseEnter={() => setHovered({ datum: d, x: margin.left + x + bw / 2, y: margin.top + y })}
                  onMouseLeave={() => setHovered(null)}
                />
                <text
                  x={x + bw / 2}
                  y={innerH + 18}
                  textAnchor="middle"
                  fontSize={10.5}
                  fill="var(--chart-text)"
                  className="font-mono"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      <ChartTooltip
        visible={hovered !== null}
        x={hovered?.x ?? 0}
        y={hovered?.y ?? 0}
        containerWidth={width}
        title={hovered?.datum.label}
      >
        {hovered && (
          <div className="font-mono font-semibold">
            {fmt(hovered.datum.value, yFormat, unitSuffix)}
          </div>
        )}
      </ChartTooltip>
    </div>
  );
}
