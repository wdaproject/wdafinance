import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/lib/constants/brand';
import { CRYPTO_PROFILES, FOREX_RATES, MARKET_OVERVIEW_CARDS, YIELD_CURVE_DATA } from '@/lib/data/markets';
import { STOCK_PROFILES } from '@/lib/data/stocks';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import { YieldCurveChart } from '@/components/charts/YieldCurveChart';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Markets Overview',
  description:
    'Illustrative global market dashboard covering equity profiles, cryptocurrencies, foreign exchange pairs, and government bond yield curves.',
};

export default function MarketsPage() {
  return (
    <div className="wda-container space-y-10 py-8 sm:py-10">
      <div>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Markets' }]} />
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Financial Markets Intelligence
          </h1>
          <span className="wda-demo-pill">Demonstration Data</span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {BRAND.demoNotice}
        </p>
      </div>

      {/* Snapshot Grid */}
      <section>
        <h2 className="font-editorial mb-4 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
          Cross-Asset Snapshot
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {MARKET_OVERVIEW_CARDS.map((card) => {
            const positive = card.changePercent >= 0;
            const color = positive ? 'var(--positive)' : 'var(--negative)';
            return (
              <div key={card.id} className="wda-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-mono text-xs font-bold">{card.symbol}</div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{card.name}</div>
                  </div>
                  <span className="font-mono text-xs font-semibold" style={{ color }}>
                    {positive ? '+' : ''}{card.changePercent.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2 flex items-end justify-between gap-2">
                  <div className="font-mono text-lg font-bold tabular-nums">
                    {card.unit ?? ''}{card.price.toLocaleString('en-US', { minimumFractionDigits: card.decimals ?? 2 })}
                    {card.assetClass === 'bond' ? '%' : ''}
                  </div>
                  <div className="w-20">
                    <MiniSparkline values={card.sparkline} color={color} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Equity Profiles Table */}
      <section id="equities" className="wda-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-xl font-semibold" style={{ color: 'var(--ink)' }}>
            Featured Stock Profiles
          </h2>
          <span className="wda-demo-pill">Demo Fundamentals</span>
        </div>
        <div className="wda-scroll-x">
          <table className="wda-table">
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Company</th>
                <th>Sector</th>
                <th className="text-right">Price</th>
                <th className="text-right">Mkt Cap</th>
                <th className="text-right">P/E</th>
                <th className="text-right">Div Yield</th>
                <th className="text-right">Beta</th>
                <th className="text-right">Profile</th>
              </tr>
            </thead>
            <tbody>
              {STOCK_PROFILES.map((s) => (
                <tr key={s.ticker}>
                  <td className="font-mono font-bold" style={{ color: 'var(--wda-blue-text)' }}>{s.ticker}</td>
                  <td className="font-medium">{s.name}</td>
                  <td className="text-xs" style={{ color: 'var(--ink-muted)' }}>{s.sector}</td>
                  <td className="text-right font-mono tabular-nums">${s.price.toFixed(2)}</td>
                  <td className="text-right font-mono tabular-nums">${s.marketCapBillions.toLocaleString()}B</td>
                  <td className="text-right font-mono tabular-nums">{s.peRatio.toFixed(1)}×</td>
                  <td className="text-right font-mono tabular-nums">{s.dividendYield.toFixed(2)}%</td>
                  <td className="text-right font-mono tabular-nums">{s.beta.toFixed(2)}</td>
                  <td className="text-right">
                    <Link href={`/markets/stocks/${s.ticker}`} className="text-xs font-semibold hover:underline" style={{ color: 'var(--wda-green-text)' }}>
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Crypto Profiles */}
      <section id="crypto" className="wda-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-xl font-semibold" style={{ color: 'var(--ink)' }}>
            Cryptocurrency Intelligence
          </h2>
          <span className="wda-demo-pill">Demo Crypto Data</span>
        </div>
        <div className="wda-scroll-x">
          <table className="wda-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Asset</th>
                <th>Consensus</th>
                <th className="text-right">Price</th>
                <th className="text-right">24h</th>
                <th className="text-right">Market Cap</th>
                <th className="text-right">Dominance</th>
                <th className="text-right">Profile</th>
              </tr>
            </thead>
            <tbody>
              {CRYPTO_PROFILES.map((c) => {
                const pos = c.change24h >= 0;
                return (
                  <tr key={c.symbol}>
                    <td className="font-mono font-bold" style={{ color: 'var(--wda-blue-text)' }}>{c.symbol}</td>
                    <td className="font-medium">{c.name}</td>
                    <td className="text-xs" style={{ color: 'var(--ink-muted)' }}>{c.consensus}</td>
                    <td className="text-right font-mono tabular-nums">${c.price.toLocaleString()}</td>
                    <td className="text-right font-mono tabular-nums" style={{ color: pos ? 'var(--positive)' : 'var(--negative)' }}>
                      {pos ? '+' : ''}{c.change24h.toFixed(2)}%
                    </td>
                    <td className="text-right font-mono tabular-nums">${c.marketCapBillions.toLocaleString()}B</td>
                    <td className="text-right font-mono tabular-nums">{c.dominancePercent.toFixed(1)}%</td>
                    <td className="text-right">
                      <Link href={`/markets/crypto/${c.symbol}`} className="text-xs font-semibold hover:underline" style={{ color: 'var(--wda-green-text)' }}>
                        Open →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Yield Curve & FX */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartContainer
            title="Government Bond Yield Curve (Illustrative)"
            subtitle="Comparison of current vs. prior year and long-term average term structure"
            freshness="demonstration"
          >
            <YieldCurveChart data={YIELD_CURVE_DATA} />
          </ChartContainer>
        </div>

        <section className="wda-card p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
              Major FX Pairs
            </h2>
            <span className="wda-demo-pill">Demo</span>
          </div>
          <div className="wda-scroll-x">
            <table className="wda-table">
              <thead>
                <tr>
                  <th>Pair</th>
                  <th className="text-right">Spot</th>
                  <th className="text-right">Change</th>
                  <th className="text-right">Spread</th>
                </tr>
              </thead>
              <tbody>
                {FOREX_RATES.map((fx) => {
                  const pos = fx.changePct >= 0;
                  return (
                    <tr key={fx.pair}>
                      <td>
                        <div className="font-mono text-xs font-bold">{fx.pair}</div>
                        <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>{fx.note}</div>
                      </td>
                      <td className="text-right font-mono tabular-nums">{fx.rate.toFixed(fx.pair.includes('JPY') || fx.pair.includes('KES') ? 2 : 4)}</td>
                      <td className="text-right font-mono tabular-nums" style={{ color: pos ? 'var(--positive)' : 'var(--negative)' }}>
                        {pos ? '+' : ''}{fx.changePct.toFixed(2)}%
                      </td>
                      <td className="text-right font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {fx.spreadBps} bps
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
