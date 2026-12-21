import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CalculatorCatalogClient } from '@/components/calculators/CalculatorCatalogClient';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Financial Calculators',
  description:
    '20 live financial calculators powered by a modular TypeScript calculation engine: Compound Interest, NPV, IRR, WACC, CAPM, Loan Amortisation, Bond YTM, Sharpe Ratio, Black-Scholes, VaR, and more.',
};

export default function CalculatorsPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Financial Calculators' }]} />

      <div className="mb-8 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Financial Calculator Laboratory
          </h1>
          <span className="wda-demo-pill">20 Live Engines</span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Accurate, transparent financial tools built on a central IEEE-754 TypeScript engine. Every calculator displays its formula, variable definitions, step-by-step derivations, interactive D3.js chart, and assumptions.
        </p>
      </div>

      <Suspense fallback={<div className="wda-card p-8 text-sm">Loading calculator catalog…</div>}>
        <CalculatorCatalogClient />
      </Suspense>
    </div>
  );
}
