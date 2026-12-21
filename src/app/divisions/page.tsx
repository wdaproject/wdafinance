import type { Metadata } from 'next';
import Link from 'next/link';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { FINANCIAL_DIVISIONS } from '@/lib/data/divisions';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'The 15 Financial Divisions',
  description:
    'Explore all 15 specialist divisions of WDA Finance covering stocks, crypto, calculators, charts, corporate finance, quant, derivatives, fixed income, FX, risk, macro, accounting, fintech, and education.',
};

export default function DivisionsPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: '15 Financial Divisions' }]} />
      <div className="mb-8 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
          The 15 Major Financial Divisions
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Structured architecture for expanding WDA Finance into a comprehensive financial intelligence and computational finance ecosystem.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {FINANCIAL_DIVISIONS.map((div) => (
          <Link
            key={div.slug}
            href={`/divisions/${div.slug}`}
            className="wda-card-interactive flex flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold" style={{ color: PILLAR_COLORS[div.pillar].text }}>
                  DIVISION {div.number}
                </span>
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PILLAR_COLORS[div.pillar].cssVar }} />
              </div>
              <h2 className="font-editorial mt-2 text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                {div.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {div.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {div.focusAreas.slice(0, 3).map((fa) => (
                  <span
                    key={fa}
                    className="rounded px-2 py-0.5 text-[10px] font-medium"
                    style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                  >
                    {fa}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 text-xs font-semibold" style={{ color: 'var(--wda-blue-text)' }}>
              Open division →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
