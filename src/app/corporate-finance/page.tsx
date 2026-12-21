import type { Metadata } from 'next';
import Link from 'next/link';
import { getRelatedCalculators } from '@/lib/calculators/registry';
import { RESEARCH_ARTICLES } from '@/lib/data/research';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Corporate Finance',
  description:
    'Capital budgeting, capital structure, WACC, CAPM, NPV, IRR, DCF valuation, dividend policy, and corporate financial analysis.',
};

export default function CorporateFinancePage() {
  const calcs = getRelatedCalculators(['npv', 'irr', 'wacc', 'capm', 'pe-ratio', 'dividend-yield']);
  const research = RESEARCH_ARTICLES.filter(
    (a) => a.divisionSlug === 'corporate-finance' || a.divisionSlug === 'fixed-income-money-markets',
  );

  return (
    <div className="wda-container space-y-10 py-8 sm:py-10">
      <div>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Corporate Finance' }]} />
        <div className="border-b pb-5" style={{ borderColor: 'var(--border)' }}>
          <span className="font-mono text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--wda-brown-text)' }}>
            Division 05 · Capital &amp; Valuation
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Corporate Finance &amp; Valuation
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
            Analyse capital budgeting projects, blend debt and equity costs of capital, and evaluate enterprise valuation drivers with transparent financial mathematics.
          </p>
        </div>
      </div>

      <section>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Corporate Finance Toolkit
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
          Core Valuation Pillars
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { title: 'Capital Budgeting', body: 'Compare mutually exclusive projects using NPV dollar value creation, Profitability Index, and IRR hurdle spreads.' },
            { title: 'Capital Structure & WACC', body: 'Balance equity cost (CAPM) with the after-tax debt shield (1 − T) using market-value enterprise weights.' },
            { title: 'Dividend Policy & Multiples', body: 'Evaluate payout sustainability, earnings yield, and free cash flow conversion alongside peer multiples.' },
          ].map((p) => (
            <div key={p.title} className="wda-card p-5">
              <h3 className="font-editorial text-base font-semibold" style={{ color: 'var(--ink)' }}>{p.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Related Research Notes
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {research.map((a) => (
            <Link key={a.slug} href={`/research/${a.slug}`} className="wda-card-interactive block p-5">
              <div className="font-mono text-[10px] uppercase" style={{ color: 'var(--wda-brown-text)' }}>{a.category}</div>
              <h3 className="font-editorial mt-1 text-lg font-semibold" style={{ color: 'var(--ink)' }}>{a.title}</h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>{a.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
