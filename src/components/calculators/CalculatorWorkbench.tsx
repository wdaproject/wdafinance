'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getCalculatorBySlug, getRelatedCalculators } from '@/lib/calculators/registry';
import { CALCULATOR_CATEGORIES } from '@/lib/constants/brand';
import { formatCalcValue } from '@/lib/utils/format';
import { exportRowsAsCsv } from '@/lib/utils/export';
import { AllocationDonutChart } from '@/components/charts/AllocationDonutChart';
import { BarChart } from '@/components/charts/BarChart';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { NumericLineChart } from '@/components/charts/NumericLineChart';

export function CalculatorWorkbench({ slug }: { slug: string }) {
  const calc = getCalculatorBySlug(slug);

  const initialInputs = useMemo(() => {
    if (!calc) return {};
    const map: Record<string, string> = {};
    for (const inp of calc.inputs) {
      map[inp.id] = inp.defaultValue;
    }
    return map;
  }, [calc]);

  const [values, setValues] = useState<Record<string, string>>(initialInputs);

  if (!calc) return null;

  const outcome = calc.compute(values);
  const categoryMeta = CALCULATOR_CATEGORIES[calc.category];
  const related = getRelatedCalculators(calc.relatedSlugs);

  const handleReset = () => setValues(initialInputs);
  const handleLoadExample = () => setValues({ ...values, ...calc.example.inputs });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            {categoryMeta.label}
          </span>
          <span className="wda-demo-pill">Educational Illustration</span>
        </div>
        <h1 className="font-editorial text-2xl font-bold sm:text-3xl" style={{ color: 'var(--ink)' }}>
          {calc.name}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          {calc.summary}
        </p>
      </div>

      {/* Main Split: Inputs + Results */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inputs Panel */}
        <section className="wda-card p-5 lg:col-span-5" aria-label="Calculator inputs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
              Input Parameters
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer text-xs font-medium hover:underline"
              style={{ color: 'var(--ink-muted)' }}
            >
              Reset defaults
            </button>
          </div>

          <div className="space-y-4">
            {calc.inputs.map((inp) => (
              <div key={inp.id}>
                <label
                  htmlFor={`inp-${inp.id}`}
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {inp.label}
                </label>

                {inp.type === 'select' ? (
                  <select
                    id={`inp-${inp.id}`}
                    value={values[inp.id] ?? inp.defaultValue}
                    onChange={(e) => setValues((prev) => ({ ...prev, [inp.id]: e.target.value }))}
                    className="wda-input"
                  >
                    {inp.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : inp.type === 'cashflows' ? (
                  <textarea
                    id={`inp-${inp.id}`}
                    rows={2}
                    value={values[inp.id] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [inp.id]: e.target.value }))}
                    className="wda-input font-mono text-xs"
                    placeholder={inp.placeholder}
                  />
                ) : (
                  <div className="relative flex items-center">
                    {inp.prefix && (
                      <span
                        className="pointer-events-none absolute left-3 font-mono text-xs font-medium"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {inp.prefix}
                      </span>
                    )}
                    <input
                      id={`inp-${inp.id}`}
                      type="number"
                      step={inp.step ?? 'any'}
                      value={values[inp.id] ?? ''}
                      onChange={(e) => setValues((prev) => ({ ...prev, [inp.id]: e.target.value }))}
                      className={`wda-input font-mono tabular-nums ${inp.prefix ? 'pl-7' : ''} ${inp.suffix ? 'pr-12' : ''}`}
                    />
                    {inp.suffix && (
                      <span
                        className="pointer-events-none absolute right-3 font-mono text-xs"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {inp.suffix}
                      </span>
                    )}
                  </div>
                )}

                {inp.helpText && (
                  <p className="mt-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {inp.helpText}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
              Worked Example: {calc.example.title}
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
              {calc.example.description}
            </p>
            <button
              type="button"
              onClick={handleLoadExample}
              className="wda-btn-secondary mt-2.5 w-full text-xs"
            >
              Load Worked Example
            </button>
          </div>
        </section>

        {/* Results Panel */}
        <section className="space-y-5 lg:col-span-7" aria-label="Calculation results">
          {!outcome.ok || !outcome.result ? (
            <div
              className="wda-card border-l-4 p-5 text-sm"
              style={{ borderLeftColor: 'var(--negative)', backgroundColor: 'var(--negative-soft)', color: 'var(--ink)' }}
              role="alert"
            >
              <strong className="block font-semibold">Input Validation Error</strong>
              <span className="mt-1 block">{outcome.error}</span>
            </div>
          ) : (
            <>
              {/* Key KPI Outputs */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {outcome.result.outputs.map((out) => {
                  const accentColor =
                    out.tone === 'positive'
                      ? 'var(--positive)'
                      : out.tone === 'negative'
                        ? 'var(--negative)'
                        : out.tone === 'accent'
                          ? 'var(--wda-blue)'
                          : 'var(--ink)';
                  return (
                    <div
                      key={out.id}
                      className={`wda-card p-4 ${out.primary ? 'border-l-4' : ''}`}
                      style={out.primary ? { borderLeftColor: accentColor } : undefined}
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                        {out.label}
                      </div>
                      <div
                        className="mt-1 font-mono text-2xl font-bold tabular-nums"
                        style={{ color: out.primary ? accentColor : 'var(--ink)' }}
                      >
                        {formatCalcValue(out.value, out.format, out.decimals)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Warnings */}
              {outcome.result.warnings.length > 0 && (
                <div
                  className="rounded-md border px-4 py-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--warning-soft)',
                    borderColor: 'var(--demo-border)',
                    color: 'var(--demo-text)',
                  }}
                >
                  {outcome.result.warnings.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}

              {/* Interpretation */}
              <div className="wda-card p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                  Analytical Interpretation
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {outcome.result.interpretation}
                </p>
              </div>

              {/* Chart */}
              {outcome.result.chart && (
                <ChartContainer
                  title={outcome.result.chart.title}
                  subtitle={outcome.result.chart.subtitle}
                  sourceLabel="WDA Finance Calculation Engine (live output)"
                  freshness="historical"
                  compact
                >
                  {outcome.result.chart.kind === 'bar' && outcome.result.chart.bars && (
                    <BarChart
                      data={outcome.result.chart.bars}
                      yFormat={outcome.result.chart.yFormat}
                    />
                  )}
                  {outcome.result.chart.kind === 'donut' && outcome.result.chart.slices && (
                    <AllocationDonutChart
                      slices={outcome.result.chart.slices}
                      centerLabel="Weight"
                    />
                  )}
                  {(outcome.result.chart.kind === 'line' ||
                    outcome.result.chart.kind === 'payoff' ||
                    outcome.result.chart.kind === 'drawdown') &&
                    outcome.result.chart.series && (
                      <NumericLineChart
                        series={outcome.result.chart.series}
                        xLabel={outcome.result.chart.xLabel}
                        yFormat={outcome.result.chart.yFormat}
                        showZeroLine={outcome.result.chart.kind === 'payoff'}
                        showArea={outcome.result.chart.kind === 'drawdown'}
                      />
                    )}
                </ChartContainer>
              )}
            </>
          )}
        </section>
      </div>

      {/* Formula & Steps */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Mathematical Formula
          </h2>
          <div className="wda-formula-block mt-3">{calc.formulaDisplay}</div>
          <ul className="mt-4 space-y-1.5 text-xs">
            {calc.variables.map((v) => (
              <li key={v.symbol} className="flex gap-2">
                <code className="shrink-0 font-mono font-semibold" style={{ color: 'var(--wda-blue-text)' }}>
                  {v.symbol}
                </code>
                <span style={{ color: 'var(--ink-secondary)' }}>— {v.meaning}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Step-by-Step Breakdown
          </h2>
          {outcome.ok && outcome.result ? (
            <ol className="mt-3 space-y-2.5 text-xs">
              {outcome.result.steps.map((st, idx) => (
                <li
                  key={idx}
                  className="rounded border p-2.5"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
                >
                  <div className="font-semibold" style={{ color: 'var(--ink)' }}>
                    {idx + 1}. {st.title}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 font-mono">
                    <span style={{ color: 'var(--ink-muted)' }}>{st.expression}</span>
                    <span className="font-bold" style={{ color: 'var(--wda-green-text)' }}>{st.result}</span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-xs" style={{ color: 'var(--ink-muted)' }}>
              Enter valid parameters above to view step-by-step calculations.
            </p>
          )}
        </section>
      </div>

      {/* Optional Schedule Table (e.g. Loan Amortisation) */}
      {outcome.ok && outcome.result?.schedule && (
        <section className="wda-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
              {outcome.result.schedule.caption}
            </h2>
            <button
              type="button"
              onClick={() =>
                exportRowsAsCsv(
                  `${calc.slug}-schedule.csv`,
                  outcome.result!.schedule!.columns,
                  outcome.result!.schedule!.rows,
                )
              }
              className="cursor-pointer text-xs font-medium hover:underline"
              style={{ color: 'var(--wda-blue-text)' }}
            >
              Download CSV →
            </button>
          </div>
          <div className="wda-scroll-x">
            <table className="wda-table">
              <thead>
                <tr>
                  {outcome.result.schedule.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {outcome.result.schedule.rows.map((row, i) => (
                  <tr key={i}>
                    {outcome.result!.schedule!.columns.map((col) => (
                      <td key={col} className="font-mono tabular-nums">
                        {row[col]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Assumptions + Related Calculators */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Assumptions &amp; Limitations
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            {calc.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
          <p className="mt-3 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Calculations are performed at full IEEE-754 floating-point precision with no intermediate rounding. Outputs are educational illustrations, not financial advice.
          </p>
        </section>

        <section className="wda-card p-5">
          <h2 className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>
            Related Calculators
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/calculators/${rel.slug}`}
                className="wda-card-interactive block p-3"
              >
                <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                  {rel.shortName}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {rel.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
