import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CRYPTO_PROFILES } from '@/lib/data/markets';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { TimeLineChart } from '@/components/charts/TimeLineChart';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateStaticParams() {
  return CRYPTO_PROFILES.map((c) => ({ symbol: c.symbol }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ symbol: string }>;
}): Promise<Metadata> {
  const { symbol } = await params;
  const crypto = CRYPTO_PROFILES.find((c) => c.symbol.toUpperCase() === symbol.toUpperCase());
  if (!crypto) return { title: 'Digital Asset Not Found' };
  return {
    title: `${crypto.symbol} — ${crypto.name} Crypto Profile`,
    description: `${crypto.name} (${crypto.symbol}) tokenomics, market dominance, and illustrative historical trajectory.`,
  };
}

export default async function CryptoProfilePage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const crypto = CRYPTO_PROFILES.find((c) => c.symbol.toUpperCase() === symbol.toUpperCase());
  if (!crypto) notFound();

  const positive = crypto.change24h >= 0;

  return (
    <div className="wda-container space-y-8 py-8 sm:py-10">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Markets', href: '/markets#crypto' },
            { label: crypto.symbol },
          ]}
        />
        <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between" style={{ borderColor: 'var(--border)' }}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--wda-blue-text)' }}>
                {crypto.category}
              </span>
              <span className="wda-demo-pill">Demonstration Data</span>
            </div>
            <h1 className="font-editorial mt-1 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
              {crypto.name} ({crypto.symbol})
            </h1>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              Launched {crypto.launchYear} · Consensus: {crypto.consensus}
            </p>
          </div>
          <div className="sm:text-right">
            <div className="font-mono text-3xl font-bold tabular-nums" style={{ color: 'var(--ink)' }}>
              ${crypto.price.toLocaleString('en-US')}
            </div>
            <div className="font-mono text-xs font-semibold" style={{ color: positive ? 'var(--positive)' : 'var(--negative)' }}>
              {positive ? '+' : ''}{crypto.change24h.toFixed(2)}% (24h demo) · 7d: {crypto.change7d >= 0 ? '+' : ''}{crypto.change7d.toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Market Cap', `$${crypto.marketCapBillions.toLocaleString()}B`],
          ['24h Volume', `$${crypto.volume24hBillions.toFixed(1)}B`],
          ['Dominance', `${crypto.dominancePercent.toFixed(1)}%`],
          ['Circulating Supply', crypto.circulatingSupply],
          ['Max Supply', crypto.maxSupply],
          ['Launch Year', String(crypto.launchYear)],
        ].map(([label, val]) => (
          <div key={label} className="wda-card p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>{label}</div>
            <div className="mt-1 font-mono text-sm font-bold" style={{ color: 'var(--ink)' }}>{val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer title={`${crypto.symbol} Multi-Year Price Trajectory`} subtitle="Illustrative year-end levels (USD)" freshness="demonstration">
          <TimeLineChart
            series={[{ id: 'px', label: `${crypto.symbol} (USD)`, color: 'var(--wda-blue)', data: crypto.priceHistory }]}
            yFormat="currency"
            showArea
          />
        </ChartContainer>

        <ChartContainer title={`${crypto.symbol} Market Dominance Share`} subtitle="Illustrative percentage of total crypto market cap" freshness="demonstration">
          <TimeLineChart
            series={[{ id: 'dom', label: 'Dominance (%)', color: 'var(--wda-brown)', data: crypto.dominanceHistory }]}
            yFormat="percent"
          />
        </ChartContainer>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>Protocol Overview</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{crypto.summary}</p>
        </section>
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>Blockchain Economics</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{crypto.economics}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/calculators/max-drawdown" className="wda-btn-secondary text-xs">Max Drawdown Calculator</Link>
            <Link href="/calculators/value-at-risk" className="wda-btn-secondary text-xs">Value at Risk (VaR)</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
