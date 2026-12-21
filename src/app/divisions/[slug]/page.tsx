import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRelatedCalculators } from '@/lib/calculators/registry';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { DIVISION_BY_SLUG, FINANCIAL_DIVISIONS } from '@/lib/data/divisions';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateStaticParams() {
  return FINANCIAL_DIVISIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const div = DIVISION_BY_SLUG[slug];
  if (!div) return { title: 'Division Not Found' };
  return {
    title: `${div.number}. ${div.title}`,
    description: div.description,
  };
}

export default async function DivisionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const div = DIVISION_BY_SLUG[slug];
  if (!div) notFound();

  const calculators = getRelatedCalculators(div.calculatorSlugs);

  return (
    <div className="wda-container space-y-8 py-8 sm:py-10">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Divisions', href: '/divisions' },
            { label: div.shortTitle },
          ]}
        />
        <div className="border-b pb-5" style={{ borderColor: 'var(--border)' }}>
          <span
            className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-xs font-bold"
            style={{
              backgroundColor: PILLAR_COLORS[div.pillar].soft,
              color: PILLAR_COLORS[div.pillar].text,
            }}
          >
            DIVISION {div.number}
          </span>
          <h1 className="font-editorial mt-2 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            {div.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
            {div.description}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Core Focus Areas
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {div.focusAreas.map((area) => (
              <li
                key={area}
                className="rounded border px-3 py-2 text-xs font-medium"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
              >
                {area}
              </li>
            ))}
          </ul>
        </section>

        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Key Metrics &amp; Benchmarks
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {div.keyMetrics.map((m) => (
              <span
                key={m}
                className="rounded border px-3 py-1.5 font-mono text-xs font-semibold"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              >
                {m}
              </span>
            ))}
          </div>
          {div.dedicatedRoute && (
            <div className="mt-5">
              <Link href={div.dedicatedRoute} className="wda-btn-primary text-xs">
                Open {div.shortTitle} Workspace →
              </Link>
            </div>
          )}
        </section>
      </div>

      <section>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Interactive Calculators for {div.shortTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {calculators.map((c) => (
            <Link key={c.slug} href={`/calculators/${c.slug}`} className="wda-card-interactive block p-4">
              <h3 className="font-editorial text-base font-semibold" style={{ color: 'var(--ink)' }}>
                {c.name}
              </h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {c.summary}
              </p>
              <code className="mt-3 block truncate font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                {c.formulaDisplay}
              </code>
            </Link>
          ))}
        </div>
      </section>

      {div.datastatvizCrossLink && (
        <section
          className="wda-card border-l-4 p-5"
          style={{ borderLeftColor: 'var(--wda-green)', backgroundColor: 'var(--wda-green-soft)' }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--wda-green-text)' }}>
            WDA Ecosystem Cross-Link
          </div>
          <h3 className="font-editorial mt-1 text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            {div.datastatvizCrossLink.title}
          </h3>
          <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            {div.datastatvizCrossLink.note}
          </p>
          <a
            href={div.datastatvizCrossLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-xs font-semibold hover:underline"
            style={{ color: 'var(--wda-green-text)' }}
          >
            Read on datastatviz.org ↗
          </a>
        </section>
      )}
    </div>
  );
}
