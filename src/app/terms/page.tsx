import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms of use for WDA Finance.',
};

export default function TermsPage() {
  return (
    <div className="wda-container max-w-3xl space-y-5 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Terms of Use' }]} />
      <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        Terms of Use
      </h1>
      <div className="wda-card space-y-3 p-6 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          By using WDA Finance, you acknowledge that all information, tools, and visualisations are provided “as is” for educational and analytical exploration. Independent verification with licensed professionals and primary filings is recommended before making financial decisions.
        </p>
      </div>
    </div>
  );
}
