import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND, ECOSYSTEM_LINKS } from '@/lib/constants/brand';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'About WDA Finance',
  description: 'About WDA Finance, the financial intelligence and computational finance platform of the World Data Analysis Project.',
};

export default function AboutPage() {
  return (
    <div className="wda-container max-w-4xl space-y-8 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
      <header className="border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
          About WDA Finance
        </h1>
        <p className="mt-2 text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          <strong>WDA Finance</strong> is the specialist financial intelligence, education, research, and computational finance platform within the {BRAND.parentName} ({BRAND.acronym}) ecosystem.
        </p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          Designed for students, analysts, researchers, investors, business owners, and finance professionals, WDA Finance brings together verified financial calculators, interactive D3.js charts, equity and cryptocurrency profile frameworks, corporate finance tools, and quantitative finance explainers.
        </p>
        <p>
          Rather than duplicating general macroeconomic storytelling published on DataStatViz, WDA Finance focuses on applied financial tools, mathematical transparency, valuation models, and market-instrument research.
        </p>
      </section>

      <section className="wda-card p-5">
        <h2 className="font-editorial text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          The WDA Ecosystem
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {ECOSYSTEM_LINKS.map((item) => (
            <div key={item.name} className="rounded border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
              <div className="font-editorial font-semibold" style={{ color: 'var(--ink)' }}>{item.name}</div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>{item.description}</p>
              {item.url !== '/' && (
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
                  Visit ↗
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/calculators" className="wda-btn-primary">Explore Calculators</Link>
        <Link href="/methodology" className="wda-btn-secondary">Read Methodology</Link>
        <Link href="/sources" className="wda-btn-secondary">Data Sources</Link>
      </div>
    </div>
  );
}
