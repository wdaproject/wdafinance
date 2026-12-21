'use client';

import { useMemo, useState } from 'react';
import { arc as d3Arc, pie as d3Pie, type PieArcDatum } from 'd3-shape';
import { CHART_PALETTE } from '@/lib/constants/brand';
import type { AllocationSlice } from '@/lib/types';

interface AllocationDonutChartProps {
  slices: AllocationSlice[];
  size?: number;
  centerLabel?: string;
  ariaLabel?: string;
}

export function AllocationDonutChart({
  slices,
  size = 210,
  centerLabel = 'Allocation',
  ariaLabel = 'Interactive D3 allocation donut chart',
}: AllocationDonutChartProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const total = useMemo(() => slices.reduce((acc, s) => acc + Math.max(0, s.value), 0), [slices]);

  const arcs = useMemo(() => {
    const gen = d3Pie<AllocationSlice>().sort(null).value((d) => Math.max(0, d.value));
    return gen(slices);
  }, [slices]);

  const outerR = size / 2 - 6;
  const innerR = outerR * 0.62;
  const arcGen = d3Arc<PieArcDatum<AllocationSlice>>().innerRadius(innerR).outerRadius(outerR).padAngle(0.015);
  const activeSlice = slices.find((s) => s.id === activeId);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-center">
      <svg width={size} height={size} role="img" aria-label={ariaLabel} className="shrink-0">
        <g transform={`translate(${size / 2},${size / 2})`}>
          {arcs.map((a, idx) => {
            const color = a.data.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
            const isDim = activeId !== null && activeId !== a.data.id;
            return (
              <path
                key={a.data.id}
                d={arcGen(a) ?? ''}
                fill={color}
                opacity={isDim ? 0.45 : 1}
                onMouseEnter={() => setActiveId(a.data.id)}
                onMouseLeave={() => setActiveId(null)}
                className="cursor-pointer"
              />
            );
          })}
          <text
            textAnchor="middle"
            dy="-0.2em"
            fontSize={10.5}
            fill="var(--ink-muted)"
            className="uppercase tracking-wider"
          >
            {activeSlice ? activeSlice.label.split(' (')[0] : centerLabel}
          </text>
          <text
            textAnchor="middle"
            dy="1.1em"
            fontSize={16}
            fontWeight={700}
            fill="var(--ink)"
            className="font-mono tabular-nums"
          >
            {activeSlice && total > 0
              ? `${((Math.max(0, activeSlice.value) / total) * 100).toFixed(1)}%`
              : '100%'}
          </text>
        </g>
      </svg>

      <ul className="w-full max-w-xs space-y-1.5 text-xs">
        {slices.map((s, idx) => {
          const color = s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
          const pct = total > 0 ? (Math.max(0, s.value) / total) * 100 : 0;
          return (
            <li
              key={s.id}
              onMouseEnter={() => setActiveId(s.id)}
              onMouseLeave={() => setActiveId(null)}
              className="flex cursor-pointer items-center justify-between gap-3 rounded px-2 py-1"
              style={{
                backgroundColor: activeId === s.id ? 'var(--bg-subtle)' : 'transparent',
              }}
            >
              <span className="inline-flex items-center gap-2" style={{ color: 'var(--ink-secondary)' }}>
                <span className="h-2.5 w-2.5 shrink-0 rounded-xs" style={{ backgroundColor: color }} />
                {s.label}
              </span>
              <span className="font-mono font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                {pct.toFixed(1)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
