import type { Metadata } from 'next';
import Link from 'next/link';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { RESEARCH_ARTICLES } from '@/lib/data/research';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Research & Insights',
  description:
    'Applied financial research notes, valuation guides, fixed-income explainers, and quantitative insights published by WDA Finance.',
};

export default function ResearchPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Research & Insights' }]} />
      <div className="mb-8 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Financial Research &amp; Insights
          </h1>
          <span className="wda-demo-pill">Editorial Preview</span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Applied financial research, valuation frameworks, and quantitative primers designed to complement — never duplicate — macroeconomic stories on DataStatViz.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {RESEARCH_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            href={`/research/${article.slug}`}
            className="wda-card-interactive flex flex-col justify-between p-6"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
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
              </div>
              <h2 className="font-editorial mt-3 text-xl font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                {article.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {article.summary}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t pt-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <span style={{ color: 'var(--ink-muted)' }}>{article.author}</span>
              <span className="font-semibold" style={{ color: 'var(--wda-blue-text)' }}>Read note →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
