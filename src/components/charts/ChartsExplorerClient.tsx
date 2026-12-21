'use client';

import { useState } from 'react';
import {
  CRYPTO_MARKET_CAP_HISTORY,
  INDEX_PERFORMANCE_SERIES,
  PORTFOLIO_GROWTH_SERIES,
  YIELD_CURVE_DATA,
} from '@/lib/data/markets';
import { STOCK_PROFILES } from '@/lib/data/stocks';
import { AllocationDonutChart } from '@/components/charts/AllocationDonutChart';
import { BarChart } from '@/components/charts/BarChart';
import { CandlestickChart } from '@/components/charts/CandlestickChart';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { TimeLineChart } from '@/components/charts/TimeLineChart';
import { YieldCurveChart } from '@/components/charts/YieldCurveChart';

export function ChartsExplorerClient() {
  const [ticker, setTicker] = useState('AAPL');
  const activeStock = STOCK_PROFILES.find((s) => s.ticker === ticker) ?? STOCK_PROFILES[0];

  return (
    <div className="space-y-8">
      <section id="index-performance">
        <ChartContainer
          title="Global Asset Class Index Performance (Rebased = 100)"
          subtitle="Comparative illustrative growth of US equities, developed ex-US equities, and global bonds"
          periodLabel="2019–2025"
          csvFilename="wda-global-indices.csv"
          csvColumns={['Year', 'SP500', 'MSCI_World_exUS', 'Global_Bond']}
          csvRows={INDEX_PERFORMANCE_SERIES[0].data.map((pt, i) => ({
            Year: pt.date,
            SP500: pt.value,
            MSCI_World_exUS: INDEX_PERFORMANCE_SERIES[1].data[i].value,
            Global_Bond: INDEX_PERFORMANCE_SERIES[2].data[i].value,
          }))}
        >
          <TimeLineChart series={INDEX_PERFORMANCE_SERIES} yFormat="index" height={310} />
        </ChartContainer>
      </section>

      <section id="candlestick">
        <ChartContainer
          title={`${activeStock.ticker} OHLC Candlestick Chart`}
          subtitle="Interactive D3.js candlestick chart with open/high/low/close tooltip inspection"
          controls={
            <select
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              aria-label="Select stock ticker"
              className="wda-input py-1 text-xs"
            >
              {STOCK_PROFILES.map((s) => (
                <option key={s.ticker} value={s.ticker}>
                  {s.ticker} — {s.name}
                </option>
              ))}
            </select>
          }
          csvFilename={`${activeStock.ticker}-ohlc.csv`}
          csvColumns={['Date', 'Open', 'High', 'Low', 'Close']}
          csvRows={activeStock.ohlcHistory.map((d) => ({
            Date: d.date,
            Open: d.open,
            High: d.high,
            Low: d.low,
            Close: d.close,
          }))}
        >
          <CandlestickChart data={activeStock.ohlcHistory} height={310} />
        </ChartContainer>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section id="yield-curve">
          <ChartContainer
            title="Treasury Yield Curve Structure"
            subtitle="Term structure across 1M to 30Y maturities"
          >
            <YieldCurveChart data={YIELD_CURVE_DATA} />
          </ChartContainer>
        </section>

        <section id="portfolio-allocation">
          <ChartContainer
            title="Illustrative Balanced 60/40 Allocation"
            subtitle="Interactive D3.js donut chart with hover breakdown"
          >
            <AllocationDonutChart
              centerLabel="Portfolio"
              slices={[
                { id: 'us-eq', label: 'US Equities', value: 40, color: 'var(--wda-blue)' },
                { id: 'intl-eq', label: 'International Equities', value: 20, color: 'var(--wda-green)' },
                { id: 'gov-bond', label: 'Government Bonds', value: 25, color: 'var(--wda-brown)' },
                { id: 'corp-bond', label: 'Corporate Bonds', value: 10, color: 'var(--chart-series-4)' },
                { id: 'cash', label: 'T-Bills / Cash', value: 5, color: 'var(--chart-series-8)' },
              ]}
            />
          </ChartContainer>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer
          title="10-Year Model Portfolio Growth ($100k)"
          subtitle="Growth (80/20), Balanced (60/40), and Conservative (30/70)"
        >
          <TimeLineChart series={PORTFOLIO_GROWTH_SERIES} yFormat="currency" />
        </ChartContainer>

        <ChartContainer
          title="Aggregate Crypto Market Cap ($B)"
          subtitle="Illustrative annual digital-asset capitalisation"
        >
          <BarChart data={CRYPTO_MARKET_CAP_HISTORY} yFormat="currency" unitSuffix="B" />
        </ChartContainer>
      </div>
    </div>
  );
}
