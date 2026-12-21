'use client';

import type { ReactNode } from 'react';

interface ChartTooltipProps {
  visible: boolean;
  x: number;
  y: number;
  containerWidth: number;
  title?: string;
  children: ReactNode;
}

export function ChartTooltip({
  visible,
  x,
  y,
  containerWidth,
  title,
  children,
}: ChartTooltipProps) {
  if (!visible) return null;

  const flipLeft = x > containerWidth * 0.62;
  const clampedX = Math.max(8, Math.min(x, containerWidth - 8));

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute z-20 rounded-md px-3 py-2 text-xs shadow-md"
      style={{
        left: flipLeft ? undefined : clampedX + 12,
        right: flipLeft ? Math.max(8, containerWidth - clampedX + 12) : undefined,
        top: Math.max(8, y - 14),
        maxWidth: '240px',
        backgroundColor: 'var(--chart-tooltip-bg)',
        color: 'var(--chart-tooltip-fg)',
      }}
    >
      {title && <div className="mb-1 font-semibold tabular-nums">{title}</div>}
      <div className="space-y-0.5 tabular-nums">{children}</div>
    </div>
  );
}
