import type { Metadata } from 'next';
import { ChartsExplorerClient } from '@/components/charts/ChartsExplorerClient';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Financial Charts & Visualisations',
  description:
    'Interactive D3.js financial visualizations: OHLC candlesticks, Treasury yield curves, asset-class index performance, portfolio allocation, and crypto market capitalization.',
};

export default function ChartsPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Financial Charts' }]} />
      <div className="mb-8 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Financial Charts &amp; Visualisations
          </h1>
          <span className="wda-demo-pill">D3.js v7 · Demo Series</span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          All visualisations are rendered directly with D3.js for precision scaling, accessibility, responsive layout, theme parity, and one-click CSV data export.
        </p>
      </div>
      <ChartsExplorerClient />
    </div>
  );
}
