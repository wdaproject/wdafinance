import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy placeholder for WDA Finance.',
};

export default function PrivacyPage() {
  return (
    <div className="wda-container max-w-3xl space-y-5 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]} />
      <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        Privacy Policy
      </h1>
      <div className="wda-card space-y-3 p-6 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          In this preview frontend, all financial calculator inputs are evaluated strictly locally in your browser. No calculator inputs, personal financial figures, or portfolios are transmitted to external servers.
        </p>
        <p>
          Theme preference (<code>wda-theme</code>) is stored solely in browser <code>localStorage</code>.
        </p>
      </div>
    </div>
  );
}
