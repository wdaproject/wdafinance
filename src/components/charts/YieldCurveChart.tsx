'use client';

import { useMemo, useState } from 'react';
import { max, min } from 'd3-array';
import { scaleLinear, scalePoint } from 'd3-scale';
import { curveMonotoneX, line as d3Line } from 'd3-shape';
import type { YieldCurvePoint } from '@/lib/types';
import { ChartLegend } from './ChartLegend';
import { ChartTooltip } from './ChartTooltip';
import { useContainerWidth } from './useContainerWidth';

interface YieldCurveChartProps {
  data: YieldCurvePoint[];
  height?: number;
}

const SERIES_META = [
  { id: 'currentYield', label: 'Current Curve', color: 'var(--wda-blue)', dashArray: undefined },
  { id: 'priorYearYield', label: '1 Year Ago', color: 'var(--wda-brown)', dashArray: '5,3' },
  { id: 'historicalAvgYield', label: 'Long-Term Average', color: 'var(--wda-green)', dashArray: '2,3' },
] as const;

export function YieldCurveChart({ data, height = 270 }: YieldCurveChartProps) {
  const { ref, width } = useContainerWidth(640);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const margin = { top: 14, right: 20, bottom: 28, left: 48 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  const { xScale, yScale, yTicks } = useMemo(() => {
    const vals: number[] = [];
    for (const d of data) {
      if (!hidden.has('currentYield')) vals.push(d.currentYield);
      if (!hidden.has('priorYearYield')) vals.push(d.priorYearYield);
      if (!hidden.has('historicalAvgYield')) vals.push(d.historicalAvgYield);
    }
    const yMin = Math.max(0, (min(vals) ?? 0) - 0.5);
    const yMax = (max(vals) ?? 6) + 0.4;
    const xS = scalePoint<string>().domain(data.map((d) => d.maturityLabel)).range([0, innerW]).padding(0.1);
    const yS = scaleLinear().domain([yMin, yMax]).nice(5).range([innerH, 0]);
    return { xScale: xS, yScale: yS, yTicks: yS.ticks(5) };
  }, [data, hidden, innerW, innerH]);

  const toggle = (id: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div ref={ref} className="relative w-full">
      <div className="mb-2.5">
        <ChartLegend
          items={SERIES_META.map((m) => ({ id: m.id, label: m.label, color: m.color, dashArray: m.dashArray }))}
          hiddenIds={hidden}
          onToggle={toggle}
        />
      </div>

      <svg width={width} height={height} role="img" aria-label="Treasury yield curve comparison chart" className="block overflow-visible">
        <g transform={`translate(${margin.left},${margin.top})`}>
          {yTicks.map((t) => (
            <g key={t} transform={`translate(0,${yScale(t)})`}>
              <line x1={0} x2={innerW} stroke="var(--chart-grid)" strokeWidth={1} />
              <text x={-8} dy="0.32em" textAnchor="end" fontSize={10.5} fill="var(--chart-text)" className="font-mono tabular-nums">
                {t.toFixed(1)}%
              </text>
            </g>
          ))}

          {data.map((d) => (
            <text key={d.maturityLabel} x={xScale(d.maturityLabel) ?? 0} y={innerH + 18} textAnchor="middle" fontSize={10.5} fill="var(--chart-text)" className="font-mono">
              {d.maturityLabel}
            </text>
          ))}

          {SERIES_META.filter((m) => !hidden.has(m.id)).map((meta) => {
            const path =
              d3Line<YieldCurvePoint>()
                .x((d) => xScale(d.maturityLabel) ?? 0)
                .y((d) => yScale(d[meta.id]))
                .curve(curveMonotoneX)(data) ?? '';
            return (
              <g key={meta.id}>
                <path d={path} fill="none" stroke={meta.color} strokeWidth={2.2} strokeDasharray={meta.dashArray} />
                {data.map((d, idx) => (
                  <circle
                    key={`${meta.id}-${d.maturityLabel}`}
                    cx={xScale(d.maturityLabel) ?? 0}
                    cy={yScale(d[meta.id])}
                    r={hoverIdx === idx ? 4 : 2.5}
                    fill={meta.color}
                  />
                ))}
              </g>
            );
          })}

          {hoverIdx !== null && (
            <line
              x1={xScale(data[hoverIdx].maturityLabel) ?? 0}
              x2={xScale(data[hoverIdx].maturityLabel) ?? 0}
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
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = e.clientX - rect.left;
              const relY = e.clientY - rect.top;
              let best = 0;
              let dist = Infinity;
              data.forEach((d, idx) => {
                const diff = Math.abs((xScale(d.maturityLabel) ?? 0) - relX);
                if (diff < dist) {
                  dist = diff;
                  best = idx;
                }
              });
              setHoverIdx(best);
              setPointer({ x: margin.left + (xScale(data[best].maturityLabel) ?? 0), y: margin.top + relY });
            }}
            onMouseLeave={() => setHoverIdx(null)}
          />
        </g>
      </svg>

      <ChartTooltip
        visible={hoverIdx !== null}
        x={pointer.x}
        y={pointer.y}
        containerWidth={width}
        title={hoverIdx !== null ? `${data[hoverIdx].maturityLabel} Maturity` : undefined}
      >
        {hoverIdx !== null &&
          SERIES_META.filter((m) => !hidden.has(m.id)).map((meta) => (
            <div key={meta.id} className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.label}
              </span>
              <span className="font-mono font-semibold">{data[hoverIdx][meta.id].toFixed(2)}%</span>
            </div>
          ))}
      </ChartTooltip>
    </div>
  );
}
