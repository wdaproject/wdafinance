import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SearchPageClient } from '@/components/search/SearchPageClient';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Search WDA Finance',
  description: 'Search calculators, stocks, cryptocurrencies, financial divisions, research articles, formulas, and charts.',
};

export default function SearchPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />
      <h1 className="font-editorial mb-5 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        Search &amp; Discovery
      </h1>
      <Suspense fallback={<div className="wda-card p-8 text-sm">Loading search index…</div>}>
        <SearchPageClient />
      </Suspense>
    </div>
  );
}
