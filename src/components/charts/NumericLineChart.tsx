'use client';

import { useMemo, useState } from 'react';
import { bisector, max, min } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { area as d3Area, curveMonotoneX, line as d3Line } from 'd3-shape';
import { CHART_PALETTE } from '@/lib/constants/brand';
import type { ChartSeries, NumericPoint } from '@/lib/types';
import { ChartLegend } from './ChartLegend';
import { ChartTooltip } from './ChartTooltip';
import { useContainerWidth } from './useContainerWidth';

interface NumericLineChartProps {
  series: ChartSeries[];
  height?: number;
  xLabel?: string;
  yFormat?: 'currency' | 'percent' | 'number';
  showArea?: boolean;
  showZeroLine?: boolean;
  ariaLabel?: string;
}

function formatAxisVal(v: number, preset: 'currency' | 'percent' | 'number'): string {
  if (preset === 'currency') {
    return `${v < 0 ? '-' : ''}$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Math.abs(v))}`;
  }
  if (preset === 'percent') {
    return `${v.toFixed(1)}%`;
  }
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v);
}

const bisectX = bisector<NumericPoint, number>((d) => d.x).center;

export function NumericLineChart({
  series,
  height = 260,
  xLabel,
  yFormat = 'number',
  showArea = false,
  showZeroLine = false,
  ariaLabel = 'Interactive D3 financial chart',
}: NumericLineChartProps) {
  const { ref, width } = useContainerWidth(600);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());

  const isMobile = width < 440;
  const margin = {
    top: 14,
    right: isMobile ? 12 : 20,
    bottom: xLabel ? 42 : 28,
    left: isMobile ? 48 : 62,
  };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  const colored = useMemo(
    () =>
      series.map((s, idx) => ({
        ...s,
        color: s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length],
      })),
    [series],
  );

  const visible = useMemo(
    () => colored.filter((s) => !hiddenIds.has(s.id) && s.data.length > 0),
    [colored, hiddenIds],
  );

  const { xScale, yScale, xTicks, yTicks, xValues } = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (const s of visible) {
      for (const p of s.data) {
        xs.push(p.x);
        ys.push(p.y);
      }
    }
    if (showZeroLine) ys.push(0);
    const xMin = min(xs) ?? 0;
    const xMax = max(xs) ?? 1;
    let yMin = min(ys) ?? 0;
    let yMax = max(ys) ?? 1;
    const pad = Math.max((yMax - yMin) * 0.1, Math.abs(yMax) * 0.02, 0.5);
    yMin = yMin >= 0 && yMin - pad < 0 ? 0 : yMin - pad;
    yMax += pad;

    const xS = scaleLinear().domain([xMin, xMax === xMin ? xMin + 1 : xMax]).range([0, innerW]);
    const yS = scaleLinear().domain([yMin, yMax === yMin ? yMin + 1 : yMax]).nice(5).range([innerH, 0]);
    const uniqueX = Array.from(new Set(xs)).sort((a, b) => a - b);

    return {
      xScale: xS,
      yScale: yS,
      xTicks: xS.ticks(isMobile ? 4 : 6),
      yTicks: yS.ticks(5),
      xValues: uniqueX,
    };
  }, [visible, innerW, innerH, isMobile, showZeroLine]);

  const toggle = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleMove = (e: React.MouseEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    if (!xValues.length) return;
    const domainX = xScale.invert(relX);
    let closest = xValues[0];
    let best = Math.abs(xValues[0] - domainX);
    for (const xv of xValues) {
      const d = Math.abs(xv - domainX);
      if (d < best) {
        best = d;
        closest = xv;
      }
    }
    setHoverX(closest);
    setPointer({ x: margin.left + xScale(closest), y: margin.top + relY });
  };

  const hasZeroInDomain = yScale.domain()[0] <= 0 && yScale.domain()[1] >= 0;

  return (
    <div ref={ref} className="relative w-full">
      {colored.length > 1 && (
        <div className="mb-2.5">
          <ChartLegend
            items={colored.map((s) => ({ id: s.id, label: s.label, color: s.color, dashArray: s.dashArray }))}
            hiddenIds={hiddenIds}
            onToggle={toggle}
          />
        </div>
      )}

      <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block overflow-visible">
        <g transform={`translate(${margin.left},${margin.top})`}>
          {yTicks.map((t) => (
            <g key={t} transform={`translate(0,${yScale(t)})`}>
              <line x1={0} x2={innerW} stroke="var(--chart-grid)" strokeWidth={1} />
              <text
                x={-8}
                dy="0.32em"
                textAnchor="end"
                fontSize={10.5}
                fill="var(--chart-text)"
                className="font-mono tabular-nums"
              >
                {formatAxisVal(t, yFormat)}
              </text>
            </g>
          ))}

          {(showZeroLine || hasZeroInDomain) && yScale.domain()[0] < 0 && (
            <line
              x1={0}
              x2={innerW}
              y1={yScale(0)}
              y2={yScale(0)}
              stroke="var(--chart-axis)"
              strokeWidth={1.25}
              strokeDasharray="4,3"
            />
          )}

          {xTicks.map((t) => (
            <text
              key={t}
              x={xScale(t)}
              y={innerH + 18}
              textAnchor="middle"
              fontSize={10.5}
              fill="var(--chart-text)"
              className="font-mono tabular-nums"
            >
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </text>
          ))}

          {xLabel && (
            <text
              x={innerW / 2}
              y={innerH + 35}
              textAnchor="middle"
              fontSize={11}
              fill="var(--ink-muted)"
            >
              {xLabel}
            </text>
          )}

          {visible.map((s) => {
            const lPath =
              d3Line<NumericPoint>()
                .x((d) => xScale(d.x))
                .y((d) => yScale(d.y))
                .curve(curveMonotoneX)(s.data) ?? '';
            const aPath =
              showArea || s.id === 'dd'
                ? d3Area<NumericPoint>()
                    .x((d) => xScale(d.x))
                    .y0(yScale(hasZeroInDomain ? 0 : yScale.domain()[0]))
                    .y1((d) => yScale(d.y))
                    .curve(curveMonotoneX)(s.data) ?? ''
                : '';

            return (
              <g key={s.id}>
                {aPath && <path d={aPath} fill={s.color} fillOpacity={0.14} />}
                <path
                  d={lPath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2.2}
                  strokeDasharray={s.dashArray}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {hoverX !== null && (
            <line
              x1={xScale(hoverX)}
              x2={xScale(hoverX)}
              y1={0}
              y2={innerH}
              stroke="var(--chart-axis)"
              strokeDasharray="3,3"
            />
          )}

          <rect
            width={innerW}
            height={innerH}
            fill="transparent"
            onMouseMove={handleMove}
            onMouseLeave={() => setHoverX(null)}
          />
        </g>
      </svg>

      <ChartTooltip
        visible={hoverX !== null}
        x={pointer.x}
        y={pointer.y}
        containerWidth={width}
        title={hoverX !== null ? `${xLabel ?? 'X'}: ${Number.isInteger(hoverX) ? hoverX : hoverX.toFixed(2)}` : undefined}
      >
        {hoverX !== null &&
          visible.map((s) => {
            const idx = bisectX(s.data, hoverX);
            const pt = s.data[Math.min(s.data.length - 1, Math.max(0, idx))];
            if (!pt) return null;
            return (
              <div key={s.id} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.label}
                </span>
                <span className="font-mono font-semibold">{formatAxisVal(pt.y, yFormat)}</span>
              </div>
            );
          })}
      </ChartTooltip>
    </div>
  );
}
