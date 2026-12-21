import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Research Methodology',
  description: 'Calculation accuracy standards, floating-point precision policy, automated testing, and data verification standards for WDA Finance.',
};

export default function MethodologyPage() {
  return (
    <div className="wda-container max-w-4xl space-y-6 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Research Methodology' }]} />
      <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        Research &amp; Calculation Methodology
      </h1>
      <div className="space-y-4 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>1. Financial Formula Integrity</h2>
          <p className="mt-2">
            All formulas live inside a decoupled TypeScript calculation engine (<code>src/lib/calculators/math.ts</code>) separate from UI components. Calculations execute at full IEEE-754 double precision with zero intermediate rounding. Values are rounded strictly for display formatting.
          </p>
        </section>
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>2. Numerical Solvers &amp; Verification</h2>
          <p className="mt-2">
            Iterative metrics such as Internal Rate of Return (IRR) and Bond Yield to Maturity (YTM) use safeguarded root-finding algorithms (Newton-Raphson with bisection fallback) converging to 1e-10 tolerance. Every core formula is covered by automated unit tests including put-call parity checks for Black-Scholes pricing.
          </p>
        </section>
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>3. Data Transparency &amp; Freshness Labels</h2>
          <p className="mt-2">
            Every dataset, chart, and market card carries an explicit freshness classification (<strong>Demonstration</strong>, <strong>Historical</strong>, <strong>Delayed</strong>, or <strong>Live</strong>). Placeholder figures are never presented as real-time market quotes.
          </p>
        </section>
      </div>
    </div>
  );
}
