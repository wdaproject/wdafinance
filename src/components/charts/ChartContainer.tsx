'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import type { DataFreshness } from '@/lib/types';
import { exportRowsAsCsv } from '@/lib/utils/export';

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  sourceLabel?: string;
  periodLabel?: string;
  freshness?: DataFreshness;
  href?: string;
  hrefLabel?: string;
  controls?: ReactNode;
  csvFilename?: string;
  csvColumns?: string[];
  csvRows?: Record<string, string | number>[];
  children: ReactNode;
  className?: string;
  compact?: boolean;
}

const FRESHNESS_LABEL: Record<DataFreshness, string> = {
  demonstration: 'Demo Data',
  historical: 'Historical',
  delayed: 'Delayed',
  realtime: 'Live',
};

export function ChartContainer({
  title,
  subtitle,
  sourceLabel = 'WDA Finance Demonstration Data (placeholder)',
  periodLabel,
  freshness = 'demonstration',
  href,
  hrefLabel = 'Explore chart',
  controls,
  csvFilename,
  csvColumns,
  csvRows,
  children,
  className = '',
  compact = false,
}: ChartContainerProps) {
  const canExport = Boolean(csvFilename && csvColumns?.length && csvRows?.length);

  return (
    <figure className={`wda-card flex flex-col ${compact ? 'p-4' : 'p-4 sm:p-5'} ${className}`}>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className="font-editorial text-base font-semibold leading-snug sm:text-lg"
              style={{ color: 'var(--ink)' }}
            >
              {title}
            </h3>
            <span className="wda-demo-pill">{FRESHNESS_LABEL[freshness]}</span>
          </div>
          {subtitle && (
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {controls && <div className="flex shrink-0 flex-wrap items-center gap-2">{controls}</div>}
      </div>

      <div className="relative w-full min-w-0 flex-1">{children}</div>

      <figcaption
        className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            <strong style={{ color: 'var(--ink-secondary)' }}>Source:</strong> {sourceLabel}
          </span>
          {periodLabel && (
            <span className="tabular-nums">
              <strong style={{ color: 'var(--ink-secondary)' }}>Period:</strong> {periodLabel}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {canExport && (
            <button
              type="button"
              onClick={() => exportRowsAsCsv(csvFilename!, csvColumns!, csvRows!)}
              className="cursor-pointer font-medium hover:underline"
              style={{ color: 'var(--wda-blue-text)' }}
            >
              Download CSV
            </button>
          )}
          {href && (
            <Link
              href={href}
              className="font-medium hover:underline"
              style={{ color: 'var(--wda-green-text)' }}
            >
              {hrefLabel} →
            </Link>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
