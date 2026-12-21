import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Financial Disclaimer',
  description: 'Educational and informational disclaimer for WDA Finance calculators, market snapshots, and research publications.',
};

export default function DisclaimerPage() {
  return (
    <div className="wda-container max-w-4xl space-y-5 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Financial Disclaimer' }]} />
      <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        Financial Disclaimer
      </h1>
      <div className="wda-card space-y-4 p-6 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          <strong>Not Investment Advice:</strong> All content, calculators, visualisations, ratios, and research published on WDA Finance are provided strictly for educational, analytical, and informational purposes. Nothing on this website constitutes personalised investment, financial, legal, accounting, or tax advice.
        </p>
        <p>
          <strong>Demonstration Data Notice:</strong> During preview development, market prices, index values, company financial statements, cryptocurrency figures, FX rates, and yield curves are clearly labelled <em>Demonstration Data</em>. They do not represent live or executable market quotes.
        </p>
        <p>
          <strong>No Guaranteed Outcomes:</strong> Financial calculations illustrate theoretical mathematical relationships under stated assumptions (such as constant interest rates, normal return distributions, or fixed dividend payouts). Actual market outcomes involve risk, volatility, fees, taxes, and potential loss of principal.
        </p>
      </div>
    </div>
  );
}
