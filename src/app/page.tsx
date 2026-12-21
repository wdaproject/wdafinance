import Link from 'next/link';
import { getFeaturedCalculators } from '@/lib/calculators/registry';
import { BRAND, PILLAR_COLORS } from '@/lib/constants/brand';
import { FINANCIAL_DIVISIONS } from '@/lib/data/divisions';
import { EDUCATION_TRACKS } from '@/lib/data/education';
import { MARKET_OVERVIEW_CARDS } from '@/lib/data/markets';
import { RESEARCH_ARTICLES } from '@/lib/data/research';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import { HeroSearch } from '@/components/home/HeroSearch';
import { HomeMarketCharts } from '@/components/home/HomeMarketCharts';
import { ArrowRightIcon } from '@/components/ui/Icons';

export default function HomePage() {
  const featuredCalcs = getFeaturedCalculators();

  return (
    <div>
      {/* A. Hero Section */}
      <section
        className="border-b"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container py-12 sm:py-16 lg:py-20">
          <div className="max-w-4xl">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-mono font-semibold uppercase tracking-wide"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink-secondary)',
                }}
              >
                World Data Analysis Ecosystem
              </span>
              <span className="wda-demo-pill">Preview · Demo Market Data</span>
            </div>

            <h1
              className="font-editorial text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl"
              style={{ color: 'var(--ink)' }}
            >
              {BRAND.tagline}
            </h1>

            <p
              className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {BRAND.subtitle}
            </p>

            <HeroSearch />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/calculators" className="wda-btn-primary">
                Explore Calculators
                <ArrowRightIcon size={15} />
              </Link>
              <Link href="/markets" className="wda-btn-secondary">
                Explore Markets
              </Link>
              <Link href="/research" className="wda-btn-secondary">
                Financial Research
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* B. Market Overview Dashboard */}
      <section className="wda-container py-12">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                Market Overview
              </h2>
              <span className="wda-demo-pill">Demonstration Data</span>
            </div>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Illustrative snapshots across global indices, equities, crypto, FX, and benchmark yields. Never presented as live quotes.
            </p>
          </div>
          <Link href="/markets" className="text-sm font-semibold hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
            Full Markets Dashboard →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {MARKET_OVERVIEW_CARDS.map((card) => {
            const positive = card.changePercent >= 0;
            const trendColor = positive ? 'var(--positive)' : 'var(--negative)';
            const content = (
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-bold tracking-wide" style={{ color: 'var(--ink)' }}>
                      {card.symbol}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {card.name}
                    </div>
                  </div>
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: positive ? 'var(--positive-soft)' : 'var(--negative-soft)',
                      color: trendColor,
                    }}
                  >
                    {positive ? '+' : ''}
                    {card.changePercent.toFixed(2)}%
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 pt-1">
                  <div>
                    <div className="font-mono text-lg font-bold tabular-nums" style={{ color: 'var(--ink)' }}>
                      {card.unit ?? ''}
                      {card.price.toLocaleString('en-US', {
                        minimumFractionDigits: card.decimals ?? 2,
                        maximumFractionDigits: card.decimals ?? 2,
                      })}
                      {card.assetClass === 'bond' ? '%' : ''}
                    </div>
                    <div className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--ink-subtle)' }}>
                      {card.metaNote}
                    </div>
                  </div>
                  <div className="w-24 shrink-0">
                    <MiniSparkline values={card.sparkline} color={trendColor} label={`${card.symbol} illustrative trend`} />
                  </div>
                </div>
              </div>
            );

            return card.href ? (
              <Link key={card.id} href={card.href} className="wda-card-interactive block p-4">
                {content}
              </Link>
            ) : (
              <div key={card.id} className="wda-card p-4">
                {content}
              </div>
            );
          })}
        </div>
      </section>

      {/* C. Featured Financial Calculators */}
      <section
        className="border-y py-12"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                Featured Financial Calculators
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                Production TypeScript formulas with step-by-step derivations, sensitivity charts, and zero intermediate rounding.
              </p>
            </div>
            <Link href="/calculators" className="text-sm font-semibold hover:underline" style={{ color: 'var(--wda-green-text)' }}>
              View all 20 calculators →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCalcs.map((calc) => (
              <Link key={calc.slug} href={`/calculators/${calc.slug}`} className="wda-card-interactive flex flex-col justify-between p-5">
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide"
                    style={{ color: PILLAR_COLORS[calc.pillar].text }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PILLAR_COLORS[calc.pillar].cssVar }} />
                    {calc.shortName}
                  </span>
                  <h3 className="font-editorial mt-2 text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                    {calc.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {calc.summary}
                  </p>
                </div>
                <code className="mt-4 block truncate border-t pt-3 font-mono text-[11px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
                  {calc.formulaDisplay}
                </code>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* D. Financial Charts Section */}
      <section className="wda-container py-12">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
              Interactive D3.js Financial Visualisations
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Responsive, accessible charts with hover tooltips, interactive legends, and CSV export — built exclusively with D3.js.
            </p>
          </div>
          <Link href="/charts" className="text-sm font-semibold hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
            Open Chart Library →
          </Link>
        </div>

        <HomeMarketCharts />
      </section>

      {/* E. Financial Research */}
      <section
        className="border-y py-12"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                Financial Research &amp; Analytical Notes
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                Specialist applied-finance publications complementing DataStatViz’s global macroeconomic stories.
              </p>
            </div>
            <Link href="/research" className="text-sm font-semibold hover:underline" style={{ color: 'var(--wda-brown-text)' }}>
              All research notes →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {RESEARCH_ARTICLES.map((article) => (
              <Link
                key={article.slug}
                href={`/research/${article.slug}`}
                className="wda-card-interactive flex flex-col justify-between p-5"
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
                  <h3 className="font-editorial mt-2.5 text-lg font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                    {article.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {article.summary}
                  </p>
                </div>
                <div className="mt-4 text-xs font-semibold" style={{ color: 'var(--wda-blue-text)' }}>
                  Read research note →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* F. 15 Major Financial Divisions */}
      <section className="wda-container py-12">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
              Explore the 15 Financial Divisions
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Dedicated architecture covering equity markets, derivatives, fixed income, corporate finance, quant, risk, and fintech.
            </p>
          </div>
          <Link href="/divisions" className="text-sm font-semibold hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
            Browse full directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {FINANCIAL_DIVISIONS.map((div) => (
            <Link
              key={div.slug}
              href={div.dedicatedRoute ?? `/divisions/${div.slug}`}
              className="wda-card-interactive flex flex-col p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold" style={{ color: PILLAR_COLORS[div.pillar].text }}>
                  DIV {div.number}
                </span>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PILLAR_COLORS[div.pillar].cssVar }} />
              </div>
              <h3 className="font-editorial mt-1.5 text-base font-semibold" style={{ color: 'var(--ink)' }}>
                {div.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {div.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* G. Education & Academy Intro */}
      <section
        className="border-t py-12"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                Financial Education &amp; Formula Academy
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                Structured tracks bridging mathematical foundations, corporate valuation, and quantitative risk modelling.
              </p>
            </div>
            <Link href="/education" className="text-sm font-semibold hover:underline" style={{ color: 'var(--wda-green-text)' }}>
              Open Academy &amp; Glossary →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {EDUCATION_TRACKS.map((track) => (
              <div key={track.id} className="wda-card flex flex-col justify-between p-5">
                <div>
                  <span
                    className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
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
                  <ul className="mt-3 space-y-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {track.modules.map((m) => (
                      <li key={m.title}>• {m.title}</li>
                    ))}
                  </ul>
                </div>
                <Link href="/education" className="mt-4 text-xs font-semibold hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
                  Explore track →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
