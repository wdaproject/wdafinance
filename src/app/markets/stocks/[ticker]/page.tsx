import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRelatedCalculators } from '@/lib/calculators/registry';
import { STOCK_BY_TICKER, STOCK_PROFILES } from '@/lib/data/stocks';
import { StockProfileClient } from '@/components/markets/StockProfileClient';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateStaticParams() {
  return STOCK_PROFILES.map((s) => ({ ticker: s.ticker }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ticker: string }>;
}): Promise<Metadata> {
  const { ticker } = await params;
  const stock = STOCK_BY_TICKER[ticker.toUpperCase()];
  if (!stock) return { title: 'Stock Profile Not Found' };
  return {
    title: `${stock.ticker} — ${stock.name} Stock Profile`,
    description: `${stock.name} (${stock.ticker}) illustrative financial statements, OHLC price chart, ratios, and dividend profile on WDA Finance.`,
  };
}

export default async function StockProfilePage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const stock = STOCK_BY_TICKER[ticker.toUpperCase()];
  if (!stock) notFound();

  const positive = stock.changePercent >= 0;
  const relatedCalcs = getRelatedCalculators(stock.relatedCalculators);

  return (
    <div className="wda-container space-y-8 py-8 sm:py-10">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Markets', href: '/markets' },
            { label: stock.ticker },
          ]}
        />

        <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between" style={{ borderColor: 'var(--border)' }}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--wda-blue-text)' }}>
                {stock.exchange} : {stock.ticker}
              </span>
              <span className="wda-demo-pill">Demonstration Data</span>
            </div>
            <h1 className="font-editorial mt-1 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
              {stock.name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              {stock.sector} · {stock.industry} · {stock.country}
            </p>
          </div>
          <div className="sm:text-right">
            <div className="font-mono text-3xl font-bold tabular-nums" style={{ color: 'var(--ink)' }}>
              ${stock.price.toFixed(2)}
            </div>
            <div className="font-mono text-xs font-semibold" style={{ color: positive ? 'var(--positive)' : 'var(--negative)' }}>
              {positive ? '+' : ''}{stock.changePercent.toFixed(2)}% (Illustrative session)
            </div>
          </div>
        </div>
      </div>

      {/* Overview & Ratios */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="wda-card p-5 lg:col-span-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Company Overview
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            {stock.summary}
          </p>
          <p className="mt-3 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Provider plan: {stock.meta.provider}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          {[
            ['Market Cap', `$${stock.marketCapBillions.toLocaleString()}B`],
            ['Trailing P/E', `${stock.peRatio.toFixed(1)}×`],
            ['Forward P/E', `${stock.forwardPe.toFixed(1)}×`],
            ['P/B Ratio', `${stock.pbRatio.toFixed(1)}×`],
            ['Dividend Yield', `${stock.dividendYield.toFixed(2)}%`],
            ['Beta', stock.beta.toFixed(2)],
            ['ROE', `${stock.roe.toFixed(1)}%`],
            ['FCF Yield', `${stock.freeCashFlowYield.toFixed(1)}%`],
          ].map(([label, val]) => (
            <div key={label} className="wda-card p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                {label}
              </div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums" style={{ color: 'var(--ink)' }}>
                {val}
              </div>
            </div>
          ))}
        </div>
      </div>

      <StockProfileClient stock={stock} />

      <section className="wda-card p-5">
        <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
          Analyse {stock.ticker} with WDA Calculators
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relatedCalcs.map((c) => (
            <Link key={c.slug} href={`/calculators/${c.slug}`} className="wda-card-interactive block p-3.5">
              <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{c.shortName}</div>
              <p className="mt-1 line-clamp-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>{c.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
