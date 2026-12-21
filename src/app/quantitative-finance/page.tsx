import type { Metadata } from 'next';
import Link from 'next/link';
import { getRelatedCalculators } from '@/lib/calculators/registry';
import { RESEARCH_ARTICLES } from '@/lib/data/research';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Quantitative Finance',
  description:
    'Modern portfolio theory, covariance modelling, Sharpe ratio, Value at Risk, maximum drawdown, and Black-Scholes derivatives pricing.',
};

export default function QuantitativeFinancePage() {
  const calcs = getRelatedCalculators(['portfolio-return', 'portfolio-variance', 'sharpe-ratio', 'value-at-risk', 'max-drawdown', 'black-scholes']);
  const research = RESEARCH_ARTICLES.filter(
    (a) => a.divisionSlug === 'quantitative-finance' || a.divisionSlug === 'derivatives-structured-products',
  );

  return (
    <div className="wda-container space-y-10 py-8 sm:py-10">
      <div>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Quantitative Finance' }]} />
        <div className="border-b pb-5" style={{ borderColor: 'var(--border)' }}>
          <span className="font-mono text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--wda-blue-text)' }}>
            Division 06 · Portfolio, Derivatives &amp; Risk
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Quantitative Finance Lab
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
            Explore the mathematics of diversification, risk-adjusted returns, tail-loss distributions, and analytical option pricing with interactive D3.js payoff and sensitivity plots.
          </p>
        </div>
      </div>

      <section>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Quantitative &amp; Risk Calculators
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {calcs.map((c) => (
            <Link key={c.slug} href={`/calculators/${c.slug}`} className="wda-card-interactive block p-5">
              <h3 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>{c.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{c.summary}</p>
              <code className="mt-3 block truncate font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>{c.formulaDisplay}</code>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Key Quantitative Notes
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {research.map((a) => (
            <Link key={a.slug} href={`/research/${a.slug}`} className="wda-card-interactive block p-5">
              <div className="font-mono text-[10px] uppercase" style={{ color: 'var(--wda-blue-text)' }}>{a.category}</div>
              <h3 className="font-editorial mt-1 text-lg font-semibold" style={{ color: 'var(--ink)' }}>{a.title}</h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>{a.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
