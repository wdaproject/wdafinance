import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact WDA Finance regarding research collaborations, data sources, or platform feedback.',
};

export default function ContactPage() {
  return (
    <div className="wda-container max-w-3xl space-y-6 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
      <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        Contact WDA Finance
      </h1>
      <div className="wda-card p-6 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          For research inquiries, dataset licensing questions, formula verification reports, or feedback on the World Data Analysis Project ecosystem, official contact channels will be activated upon production deployment.
        </p>
        <p className="mt-3 text-xs" style={{ color: 'var(--ink-muted)' }}>
          Please do not submit confidential financial or personal account information through preview forms.
        </p>
      </div>
    </div>
  );
}
