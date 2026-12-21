'use client';

import { useState } from 'react';
import type { FinancialStatementRow, StockProfile } from '@/lib/types';
import { BarChart } from '@/components/charts/BarChart';
import { CandlestickChart } from '@/components/charts/CandlestickChart';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { TimeLineChart } from '@/components/charts/TimeLineChart';

function StatementTable({
  years,
  rows,
}: {
  years: string[];
  rows: FinancialStatementRow[];
}) {
  return (
    <div className="wda-scroll-x">
      <table className="wda-table">
        <thead>
          <tr>
            <th>Line Item</th>
            {years.map((y) => (
              <th key={y} className="text-right font-mono">{y}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.metric} style={r.highlight ? { backgroundColor: 'var(--bg-subtle)' } : undefined}>
              <td className={r.highlight ? 'font-semibold' : ''}>{r.metric}</td>
              {years.map((y) => {
                const v = r.values[y];
                const prefix = r.unit === 'USD_B' || r.unit === 'USD' ? '$' : '';
                const suffix = r.unit === 'USD_B' ? 'B' : r.unit === 'PERCENT' ? '%' : '';
                return (
                  <td
                    key={y}
                    className={`text-right font-mono tabular-nums ${r.highlight ? 'font-semibold' : ''}`}
                    style={v < 0 ? { color: 'var(--negative)' } : undefined}
                  >
                    {v < 0 ? `-${prefix}${Math.abs(v).toFixed(r.unit === 'USD' ? 2 : 1)}${suffix}` : `${prefix}${v.toFixed(r.unit === 'USD' ? 2 : 1)}${suffix}`}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StockProfileClient({ stock }: { stock: StockProfile }) {
  const [chartMode, setChartMode] = useState<'line' | 'candle'>('candle');
  const [stmtTab, setStmtTab] = useState<'income' | 'balance' | 'cashflow'>('income');

  const activeRows =
    stmtTab === 'income'
      ? stock.incomeStatement
      : stmtTab === 'balance'
        ? stock.balanceSheet
        : stock.cashFlow;

  return (
    <div className="space-y-6">
      <ChartContainer
        title={`${stock.ticker} Illustrative Price Action (12-Month Demo)`}
        subtitle={`${stock.exchange} · ${stock.currency} · Switch between OHLC candlestick and closing line views`}
        sourceLabel={stock.meta.source}
        freshness={stock.meta.freshness}
        controls={
          <div className="inline-flex overflow-hidden rounded border" style={{ borderColor: 'var(--border)' }}>
            {(['candle', 'line'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setChartMode(m)}
                className="cursor-pointer px-3 py-1 text-xs font-medium capitalize"
                style={{
                  backgroundColor: chartMode === m ? 'var(--wda-blue-soft)' : 'var(--surface)',
                  color: chartMode === m ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
                }}
              >
                {m === 'candle' ? 'Candlestick' : 'Line'}
              </button>
            ))}
          </div>
        }
        csvFilename={`${stock.ticker}-ohlc-demo.csv`}
        csvColumns={['Date', 'Open', 'High', 'Low', 'Close']}
        csvRows={stock.ohlcHistory.map((d) => ({
          Date: d.date,
          Open: d.open,
          High: d.high,
          Low: d.low,
          Close: d.close,
        }))}
      >
        {chartMode === 'candle' ? (
          <CandlestickChart data={stock.ohlcHistory} />
        ) : (
          <TimeLineChart
            series={[{ id: stock.ticker, label: `${stock.ticker} Close`, color: 'var(--wda-green)', data: stock.priceHistory }]}
            yFormat="currency"
            showArea
          />
        )}
      </ChartContainer>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="wda-card p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
              Financial Statements (USD Billions)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['income', 'Income Statement'],
                  ['balance', 'Balance Sheet'],
                  ['cashflow', 'Cash Flow'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStmtTab(key)}
                  className="cursor-pointer rounded border px-2.5 py-1 text-xs font-medium"
                  style={{
                    borderColor: stmtTab === key ? 'var(--wda-blue)' : 'var(--border)',
                    backgroundColor: stmtTab === key ? 'var(--wda-blue-soft)' : 'var(--surface)',
                    color: stmtTab === key ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <StatementTable years={stock.years} rows={activeRows} />
          <p className="mt-3 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Demonstration figures pending connection to SEC EDGAR / Financial Modeling Prep APIs.
          </p>
        </section>

        <ChartContainer
          title="Annual Dividend / Share"
          subtitle="Illustrative payout history ($/share)"
          freshness="demonstration"
          compact
        >
          <BarChart
            data={stock.dividendHistory.map((d) => ({
              label: d.year,
              value: d.perShare,
              color: 'var(--wda-green)',
            }))}
            height={220}
            yFormat="currency"
          />
        </ChartContainer>
      </div>
    </div>
  );
}
