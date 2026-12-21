import type { Metadata } from 'next';
import Link from 'next/link';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { EDUCATION_TRACKS, GLOSSARY_TERMS } from '@/lib/data/education';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Education Academy & Formula Glossary',
  description:
    'Structured financial mathematics, corporate finance, and quantitative finance learning tracks plus a reference glossary with formulas, worked examples, and common mistakes.',
};

export default function EducationPage() {
  return (
    <div className="wda-container space-y-12 py-8 sm:py-10">
      <div>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Education & Glossary' }]} />
        <div className="border-b pb-5" style={{ borderColor: 'var(--border)' }}>
          <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Financial Education &amp; Formula Library
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
            Learn the intuition and exact mathematics behind modern finance — from compounding fundamentals through WACC, yield to maturity, Sharpe ratios, VaR, and Black-Scholes option pricing.
          </p>
        </div>
      </div>

      {/* Learning Tracks */}
      <section>
        <h2 className="font-editorial mb-4 text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
          Structured Learning Tracks
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {EDUCATION_TRACKS.map((track) => (
            <div key={track.id} className="wda-card flex flex-col p-5">
              <span
                className="w-fit rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                style={{
                  backgroundColor: PILLAR_COLORS[track.pillar].soft,
                  color: PILLAR_COLORS[track.pillar].text,
                }}
              >
                {track.level}
              </span>
              <h3 className="font-editorial mt-2.5 text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                {track.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {track.description}
              </p>
              <ul className="mt-4 space-y-2.5 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
                {track.modules.map((m) => (
                  <li key={m.title} className="text-xs">
                    <div className="font-semibold" style={{ color: 'var(--ink)' }}>{m.title}</div>
                    <p className="mt-0.5" style={{ color: 'var(--ink-muted)' }}>{m.summary}</p>
                    {m.calculatorSlug && (
                      <Link
                        href={`/calculators/${m.calculatorSlug}`}
                        className="mt-0.5 inline-block font-medium hover:underline"
                        style={{ color: 'var(--wda-blue-text)' }}
                      >
                        Practice with calculator →
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Formula & Concept Glossary */}
      <section id="glossary">
        <h2 className="font-editorial mb-4 text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
          Financial Formula &amp; Concept Glossary
        </h2>
        <div className="space-y-5">
          {GLOSSARY_TERMS.map((item) => (
            <article key={item.slug} id={`glossary-${item.slug}`} className="wda-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
                    {item.term}
                  </h3>
                  {item.symbol && (
                    <code
                      className="rounded border px-2 py-0.5 font-mono text-xs font-semibold"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)', color: 'var(--wda-blue-text)' }}
                    >
                      {item.symbol}
                    </code>
                  )}
                </div>
                <span className="font-mono text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                  {item.category}
                </span>
              </div>

              <p className="mt-2 text-sm font-medium leading-relaxed" style={{ color: 'var(--ink)' }}>
                {item.definition}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {item.explanation}
              </p>

              {item.formula && <div className="wda-formula-block mt-4">{item.formula}</div>}

              {item.variables && (
                <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                  {item.variables.map((v) => (
                    <li key={v.symbol}>
                      <code className="font-mono font-semibold" style={{ color: 'var(--wda-blue-text)' }}>{v.symbol}</code>{' '}
                      <span style={{ color: 'var(--ink-muted)' }}>— {v.meaning}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 border-t pt-4 text-xs md:grid-cols-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <strong className="block uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>Worked Example</strong>
                  <p className="mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{item.workedExample}</p>
                </div>
                <div>
                  <strong className="block uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>Common Mistakes</strong>
                  <ul className="mt-1 list-disc space-y-1 pl-4" style={{ color: 'var(--ink-secondary)' }}>
                    {item.commonMistakes.map((cm) => <li key={cm}>{cm}</li>)}
                  </ul>
                </div>
                <div>
                  <strong className="block uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>Limitations</strong>
                  <ul className="mt-1 list-disc space-y-1 pl-4" style={{ color: 'var(--ink-secondary)' }}>
                    {item.limitations.map((lim) => <li key={lim}>{lim}</li>)}
                  </ul>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {item.relatedCalculators.map((slug) => (
                  <Link key={slug} href={`/calculators/${slug}`} className="wda-btn-secondary py-1 text-xs">
                    Open {slug.replace(/-/g, ' ')} →
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
