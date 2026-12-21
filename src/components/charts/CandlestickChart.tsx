'use client';

import { useMemo, useState } from 'react';
import { max, min } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import type { OhlcPoint } from '@/lib/types';
import { ChartTooltip } from './ChartTooltip';
import { useContainerWidth } from './useContainerWidth';

interface CandlestickChartProps {
  data: OhlcPoint[];
  height?: number;
  ariaLabel?: string;
}

export function CandlestickChart({
  data,
  height = 290,
  ariaLabel = 'Interactive D3 OHLC candlestick chart',
}: CandlestickChartProps) {
  const { ref, width } = useContainerWidth(640);
  const [hover, setHover] = useState<{ pt: OhlcPoint; x: number; y: number } | null>(null);

  const isMobile = width < 440;
  const margin = { top: 14, right: isMobile ? 10 : 18, bottom: 28, left: isMobile ? 46 : 56 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  const { xScale, yScale, yTicks } = useMemo(() => {
    const lowMin = min(data, (d) => d.low) ?? 0;
    const highMax = max(data, (d) => d.high) ?? 1;
    const pad = Math.max((highMax - lowMin) * 0.08, 1);
    const xS = scaleBand<string>().domain(data.map((d) => d.date)).range([0, innerW]).padding(0.35);
    const yS = scaleLinear().domain([lowMin - pad, highMax + pad]).nice(5).range([innerH, 0]);
    return { xScale: xS, yScale: yS, yTicks: yS.ticks(5) };
  }, [data, innerW, innerH]);

  return (
    <div ref={ref} className="relative w-full">
      <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block overflow-visible">
        <g transform={`translate(${margin.left},${margin.top})`}>
          {yTicks.map((t) => (
            <g key={t} transform={`translate(0,${yScale(t)})`}>
              <line x1={0} x2={innerW} stroke="var(--chart-grid)" strokeWidth={1} />
              <text x={-8} dy="0.32em" textAnchor="end" fontSize={10.5} fill="var(--chart-text)" className="font-mono tabular-nums">
                ${t.toFixed(0)}
              </text>
            </g>
          ))}

          {data.map((d, i) => {
            const x = (xScale(d.date) ?? 0) + xScale.bandwidth() / 2;
            const bw = Math.max(4, xScale.bandwidth());
            const bullish = d.close >= d.open;
            const color = bullish ? 'var(--positive)' : 'var(--negative)';
            const yHigh = yScale(d.high);
            const yLow = yScale(d.low);
            const yOpen = yScale(d.open);
            const yClose = yScale(d.close);
            const bodyY = Math.min(yOpen, yClose);
            const bodyH = Math.max(2, Math.abs(yClose - yOpen));

            return (
              <g
                key={d.date}
                onMouseEnter={() => setHover({ pt: d, x: margin.left + x, y: margin.top + bodyY })}
                onMouseLeave={() => setHover(null)}
                className="cursor-crosshair"
              >
                <line x1={x} x2={x} y1={yHigh} y2={yLow} stroke={color} strokeWidth={1.6} />
                <rect x={x - bw / 2} y={bodyY} width={bw} height={bodyH} fill={color} rx={1} />
                {(!isMobile || i % 2 === 0) && (
                  <text x={x} y={innerH + 18} textAnchor="middle" fontSize={10.5} fill="var(--chart-text)" className="font-mono">
                    {d.date}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <ChartTooltip
        visible={hover !== null}
        x={hover?.x ?? 0}
        y={hover?.y ?? 0}
        containerWidth={width}
        title={hover?.pt.date}
      >
        {hover && (
          <div className="space-y-0.5 font-mono text-[11px]">
            <div className="flex justify-between gap-4"><span>Open</span><span>${hover.pt.open.toFixed(2)}</span></div>
            <div className="flex justify-between gap-4"><span>High</span><span>${hover.pt.high.toFixed(2)}</span></div>
            <div className="flex justify-between gap-4"><span>Low</span><span>${hover.pt.low.toFixed(2)}</span></div>
            <div className="flex justify-between gap-4"><span>Close</span><span className="font-bold">${hover.pt.close.toFixed(2)}</span></div>
          </div>
        )}
      </ChartTooltip>
    </div>
  );
}
