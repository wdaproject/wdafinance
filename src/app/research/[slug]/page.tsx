import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRelatedCalculators } from '@/lib/calculators/registry';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { RESEARCH_ARTICLES, RESEARCH_BY_SLUG } from '@/lib/data/research';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateStaticParams() {
  return RESEARCH_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = RESEARCH_BY_SLUG[slug];
  if (!article) return { title: 'Article Not Found' };
  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function ResearchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = RESEARCH_BY_SLUG[slug];
  if (!article) notFound();

  const calculators = getRelatedCalculators(article.relatedCalculators);

  return (
    <article className="wda-container max-w-4xl py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Research', href: '/research' },
          { label: article.category },
        ]}
      />

      <header className="border-b pb-6" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="rounded px-2 py-0.5 font-semibold uppercase tracking-wide"
            style={{
              backgroundColor: PILLAR_COLORS[article.pillar].soft,
              color: PILLAR_COLORS[article.pillar].text,
            }}
          >
            {article.category}
          </span>
          <span className="font-mono" style={{ color: 'var(--ink-muted)' }}>
            {article.publishedAt} · {article.readTime}
          </span>
          {article.isDemo && <span className="wda-demo-pill">Educational Preview</span>}
        </div>
        <h1 className="font-editorial mt-3 text-3xl font-bold leading-tight sm:text-4xl" style={{ color: 'var(--ink)' }}>
          {article.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {article.summary}
        </p>
        <div className="mt-3 text-xs" style={{ color: 'var(--ink-muted)' }}>
          By <strong style={{ color: 'var(--ink-secondary)' }}>{article.author}</strong>
        </div>
      </header>

      <section
        className="wda-card my-6 border-l-4 p-5"
        style={{ borderLeftColor: 'var(--wda-blue)', backgroundColor: 'var(--bg-subtle)' }}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
          Key Takeaways
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {article.keyTakeaways.map((kt, i) => (
            <li key={i}>{kt}</li>
          ))}
        </ul>
      </section>

      <div className="space-y-8">
        {article.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-editorial text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
              {sec.heading}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
              {sec.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {sec.formula && <div className="wda-formula-block mt-4">{sec.formula}</div>}
          </section>
        ))}
      </div>

      {article.datastatvizLink && (
        <div
          className="wda-card mt-8 border-l-4 p-4 text-sm"
          style={{ borderLeftColor: 'var(--wda-green)', backgroundColor: 'var(--wda-green-soft)' }}
        >
          <strong>Ecosystem Context:</strong>{' '}
          <a
            href={article.datastatvizLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
            style={{ color: 'var(--wda-green-text)' }}
          >
            {article.datastatvizLink.label} ↗
          </a>
        </div>
      )}

      <section className="mt-10 border-t pt-6" style={{ borderColor: 'var(--border)' }}>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Apply These Concepts
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {calculators.map((c) => (
            <Link key={c.slug} href={`/calculators/${c.slug}`} className="wda-card-interactive block p-4">
              <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{c.name}</div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>{c.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
