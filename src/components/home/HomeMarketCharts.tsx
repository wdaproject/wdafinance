'use client';

import {
  CRYPTO_MARKET_CAP_HISTORY,
  INDEX_PERFORMANCE_SERIES,
  PORTFOLIO_GROWTH_SERIES,
  YIELD_CURVE_DATA,
} from '@/lib/data/markets';
import { BarChart } from '@/components/charts/BarChart';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { TimeLineChart } from '@/components/charts/TimeLineChart';
import { YieldCurveChart } from '@/components/charts/YieldCurveChart';

export function HomeMarketCharts() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ChartContainer
        title="Global Asset Class Performance (Indexed = 100)"
        subtitle="Illustrative multi-year trajectories across equities and global bonds"
        href="/charts#index-performance"
        hrefLabel="Open chart explorer"
        periodLabel="2019–2025"
        csvFilename="wda-index-performance.csv"
        csvColumns={['Date', 'SP500', 'MSCI_World_exUS', 'Global_Bond']}
        csvRows={INDEX_PERFORMANCE_SERIES[0].data.map((pt, i) => ({
          Date: pt.date,
          SP500: pt.value,
          MSCI_World_exUS: INDEX_PERFORMANCE_SERIES[1].data[i].value,
          Global_Bond: INDEX_PERFORMANCE_SERIES[2].data[i].value,
        }))}
      >
        <TimeLineChart series={INDEX_PERFORMANCE_SERIES} yFormat="index" />
      </ChartContainer>

      <ChartContainer
        title="Treasury Yield Curve Structure"
        subtitle="Current term structure vs. 1 year prior and long-term benchmark"
        href="/charts#yield-curve"
        hrefLabel="Inspect curve"
        periodLabel="1M–30Y"
        csvFilename="wda-yield-curve.csv"
        csvColumns={['Maturity', 'Current_Pct', 'Prior_Year_Pct', 'Historical_Avg_Pct']}
        csvRows={YIELD_CURVE_DATA.map((d) => ({
          Maturity: d.maturityLabel,
          Current_Pct: d.currentYield,
          Prior_Year_Pct: d.priorYearYield,
          Historical_Avg_Pct: d.historicalAvgYield,
        }))}
      >
        <YieldCurveChart data={YIELD_CURVE_DATA} />
      </ChartContainer>

      <ChartContainer
        title="Model Portfolio Growth ($100k Initial)"
        subtitle="Illustrative compounding across Growth, Balanced, and Conservative mixes"
        href="/calculators/compound-interest"
        hrefLabel="Run calculator"
        periodLabel="10 Years"
      >
        <TimeLineChart series={PORTFOLIO_GROWTH_SERIES} yFormat="currency" />
      </ChartContainer>

      <ChartContainer
        title="Total Crypto Market Capitalisation ($B)"
        subtitle="Annual illustrative aggregate digital-asset capitalisation"
        href="/markets/crypto/BTC"
        hrefLabel="Crypto profiles"
        periodLabel="2019–2025"
      >
        <BarChart data={CRYPTO_MARKET_CAP_HISTORY} yFormat="currency" unitSuffix="B" />
      </ChartContainer>
    </div>
  );
}
