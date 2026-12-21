'use client';

import { useMemo, useState } from 'react';
import { max, min } from 'd3-array';
import { scaleLinear, scalePoint } from 'd3-scale';
import { area as d3Area, curveMonotoneX, line as d3Line } from 'd3-shape';
import { CHART_PALETTE } from '@/lib/constants/brand';
import type { TimeChartSeries, TimePoint } from '@/lib/types';
import { ChartLegend } from './ChartLegend';
import { ChartTooltip } from './ChartTooltip';
import { useContainerWidth } from './useContainerWidth';

interface TimeLineChartProps {
  series: TimeChartSeries[];
  height?: number;
  yFormat?: 'currency' | 'percent' | 'index' | 'number';
  showArea?: boolean;
  ariaLabel?: string;
}

function fmt(v: number, preset: 'currency' | 'percent' | 'index' | 'number'): string {
  if (preset === 'currency') {
    return `$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(v)}`;
  }
  if (preset === 'percent') return `${v.toFixed(1)}%`;
  if (preset === 'index') return v.toFixed(0);
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v);
}

export function TimeLineChart({
  series,
  height = 270,
  yFormat = 'number',
  showArea = false,
  ariaLabel = 'Interactive D3 time-series chart',
}: TimeLineChartProps) {
  const { ref, width } = useContainerWidth(640);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const isMobile = width < 440;
  const margin = { top: 14, right: isMobile ? 12 : 20, bottom: 28, left: isMobile ? 46 : 58 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  const colored = useMemo(
    () => series.map((s, i) => ({ ...s, color: s.color ?? CHART_PALETTE[i % CHART_PALETTE.length] })),
    [series],
  );
  const visible = useMemo(() => colored.filter((s) => !hiddenIds.has(s.id) && s.data.length > 0), [colored, hiddenIds]);

  const { dates, xScale, yScale, yTicks } = useMemo(() => {
    const labelSet: string[] = [];
    const vals: number[] = [];
    for (const s of visible) {
      for (const p of s.data) {
        if (!labelSet.includes(p.date)) labelSet.push(p.date);
        vals.push(p.value);
      }
    }
    const yMinRaw = min(vals) ?? 0;
    const yMaxRaw = max(vals) ?? 1;
    const pad = Math.max((yMaxRaw - yMinRaw) * 0.12, 1);
    const xS = scalePoint<string>().domain(labelSet).range([0, innerW]).padding(0.05);
    const yS = scaleLinear().domain([Math.max(0, yMinRaw - pad), yMaxRaw + pad]).nice(5).range([innerH, 0]);
    return { dates: labelSet, xScale: xS, yScale: yS, yTicks: yS.ticks(5) };
  }, [visible, innerW, innerH]);

  const toggle = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleMove = (e: React.MouseEvent<SVGRectElement>) => {
    if (!dates.length) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    let bestIdx = 0;
    let bestDist = Infinity;
    dates.forEach((d, idx) => {
      const dist = Math.abs((xScale(d) ?? 0) - relX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    setHoverIdx(bestIdx);
    setPointer({ x: margin.left + (xScale(dates[bestIdx]) ?? 0), y: margin.top + relY });
  };

  const labelStep = isMobile && dates.length > 6 ? 2 : 1;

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
              <text x={-8} dy="0.32em" textAnchor="end" fontSize={10.5} fill="var(--chart-text)" className="font-mono tabular-nums">
                {fmt(t, yFormat)}
              </text>
            </g>
          ))}

          {dates.map((d, i) =>
            i % labelStep === 0 || i === dates.length - 1 ? (
              <text key={d} x={xScale(d) ?? 0} y={innerH + 18} textAnchor="middle" fontSize={10.5} fill="var(--chart-text)" className="font-mono">
                {d}
              </text>
            ) : null,
          )}

          {visible.map((s) => {
            const lPath =
              d3Line<TimePoint>()
                .x((d) => xScale(d.date) ?? 0)
                .y((d) => yScale(d.value))
                .curve(curveMonotoneX)(s.data) ?? '';
            const aPath = showArea
              ? d3Area<TimePoint>()
                  .x((d) => xScale(d.date) ?? 0)
                  .y0(innerH)
                  .y1((d) => yScale(d.value))
                  .curve(curveMonotoneX)(s.data) ?? ''
              : '';
            return (
              <g key={s.id}>
                {aPath && <path d={aPath} fill={s.color} fillOpacity={0.12} />}
                <path d={lPath} fill="none" stroke={s.color} strokeWidth={2.2} strokeDasharray={s.dashArray} strokeLinejoin="round" />
                {s.data.length <= 12 &&
                  s.data.map((p) => (
                    <circle key={`${s.id}-${p.date}`} cx={xScale(p.date) ?? 0} cy={yScale(p.value)} r={hoverIdx !== null && dates[hoverIdx] === p.date ? 4 : 2.2} fill={s.color} />
                  ))}
              </g>
            );
          })}

          {hoverIdx !== null && (
            <line x1={xScale(dates[hoverIdx]) ?? 0} x2={xScale(dates[hoverIdx]) ?? 0} y1={0} y2={innerH} stroke="var(--chart-axis)" strokeDasharray="3,3" />
          )}

          <rect width={innerW} height={innerH} fill="transparent" onMouseMove={handleMove} onMouseLeave={() => setHoverIdx(null)} />
        </g>
      </svg>

      <ChartTooltip
        visible={hoverIdx !== null}
        x={pointer.x}
        y={pointer.y}
        containerWidth={width}
        title={hoverIdx !== null ? dates[hoverIdx] : undefined}
      >
        {hoverIdx !== null &&
          visible.map((s) => {
            const pt = s.data.find((p) => p.date === dates[hoverIdx]);
            if (!pt) return null;
            return (
              <div key={s.id} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.label}
                </span>
                <span className="font-mono font-semibold">{fmt(pt.value, yFormat)}</span>
              </div>
            );
          })}
      </ChartTooltip>
    </div>
  );
}
