import type { CalculatorDefinition } from '@/lib/types';
import { fmtPct, fmtUsd, parseNumber, parseNumberSeries } from './helpers';
import {
  blackScholes,
  bondMacaulayDuration,
  bondPrice,
  bondYieldToMaturity,
  dividendYield,
  loanAmortisation,
  maximumDrawdown,
  parametricVar,
  peRatio,
  portfolioReturn,
  sharpeRatio,
  twoAssetPortfolioRisk,
} from './math';

export const CALCULATORS_PART_2: CalculatorDefinition[] = [
  {
    id: 'calc-loan-amortisation',
    slug: 'loan-amortisation',
    name: 'Loan Amortisation Calculator',
    shortName: 'Loan Amortisation',
    category: 'loans',
    pillar: 'brown',
    status: 'published',
    featured: true,
    summary: 'Compute fixed periodic payments, total interest cost, and a complete amortisation schedule for loans or mortgages.',
    formulaDisplay: 'PMT = P × [ i(1 + i)ⁿ ] / [ (1 + i)ⁿ − 1 ]',
    variables: [
      { symbol: 'P', meaning: 'Loan principal amount' },
      { symbol: 'i', meaning: 'Periodic interest rate (r / m)' },
      { symbol: 'n', meaning: 'Total number of payments' },
    ],
    inputs: [
      { id: 'principal', label: 'Loan Amount (P)', type: 'number', defaultValue: '250000', prefix: '$', min: 100, step: 5000 },
      { id: 'rate', label: 'Annual Interest Rate', type: 'number', defaultValue: '6.25', suffix: '%', min: 0, max: 50, step: 0.125 },
      { id: 'years', label: 'Loan Term (Years)', type: 'number', defaultValue: '30', suffix: 'yrs', min: 1, max: 50, step: 1 },
      {
        id: 'frequency',
        label: 'Payment Frequency',
        type: 'select',
        defaultValue: '12',
        options: [
          { label: 'Monthly (12/yr)', value: '12' },
          { label: 'Quarterly (4/yr)', value: '4' },
          { label: 'Annually (1/yr)', value: '1' },
        ],
      },
    ],
    example: {
      title: '15-year fixed mortgage comparison',
      description: '$320,000 mortgage over 15 years at 5.75% APR.',
      inputs: { principal: '320000', rate: '5.75', years: '15', frequency: '12' },
    },
    assumptions: [
      'Fixed interest rate throughout the entire loan term.',
      'Excludes property taxes, insurance, origination fees, and early prepayments.',
    ],
    relatedSlugs: ['present-value', 'bond-ytm', 'compound-interest'],
    compute: (raw) => {
      const p = parseNumber(raw.principal, 'Loan Amount');
      const r = parseNumber(raw.rate, 'Annual Interest Rate');
      const t = parseNumber(raw.years, 'Loan Term');
      const freq = parseNumber(raw.frequency, 'Payment Frequency');
      if (!p.ok) return p;
      if (!r.ok) return r;
      if (!t.ok) return t;
      if (!freq.ok) return freq;
      if (p.value <= 0 || r.value < 0 || t.value <= 0 || freq.value <= 0) {
        return { ok: false, error: 'Loan amount, term, and frequency must be positive; rate must be non-negative.' };
      }

      const res = loanAmortisation(p.value, r.value / 100, t.value, freq.value);
      const balanceSeries = [{ x: 0, y: p.value }];
      for (const row of res.schedule) {
        if (row.period % freq.value === 0 || row.period === res.totalPayments) {
          balanceSeries.push({ x: Number((row.period / freq.value).toFixed(2)), y: row.balance });
        }
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'pmt', label: 'Periodic Payment (PMT)', value: res.payment, format: 'currency', primary: true, tone: 'accent' },
            { id: 'interest', label: 'Total Interest Paid', value: res.totalInterest, format: 'currency', tone: 'negative' },
            { id: 'total', label: 'Total Repaid (Principal + Interest)', value: res.totalPaid, format: 'currency' },
            { id: 'count', label: 'Number of Payments', value: res.totalPayments, format: 'number', decimals: 0 },
          ],
          steps: [
            { title: 'Periodic rate & count', expression: `i = ${r.value}% / ${freq.value}, n = ${t.value} × ${freq.value}`, result: `i = ${(r.value / freq.value).toFixed(4)}%, n = ${res.totalPayments}` },
            { title: 'Fixed periodic payment', expression: 'PMT = P·i(1+i)ⁿ / ((1+i)ⁿ − 1)', result: fmtUsd(res.payment) },
            { title: 'First payment split', expression: `Interest = ${fmtUsd(res.schedule[0].interest)}, Principal = ${fmtUsd(res.schedule[0].principal)}`, result: `Balance = ${fmtUsd(res.schedule[0].balance)}` },
          ],
          interpretation: `Interest represents ${((res.totalInterest / res.totalPaid) * 100).toFixed(1)}% of total payments over ${t.value} years. Early payments go predominantly toward interest; principal paydown accelerates over time.`,
          warnings: [],
          chart: {
            kind: 'line',
            title: 'Remaining Loan Balance Over Time',
            xLabel: 'Years',
            yFormat: 'currency',
            series: [{ id: 'balance', label: 'Remaining Principal', color: 'var(--wda-brown)', data: balanceSeries }],
          },
          schedule: {
            caption: 'Amortisation Schedule (first 12 periods + final period)',
            columns: ['Period', 'Payment', 'Principal', 'Interest', 'Balance'],
            rows: [
              ...res.schedule.slice(0, 12),
              ...(res.schedule.length > 12 ? [res.schedule[res.schedule.length - 1]] : []),
            ].map((row) => ({
              Period: row.period,
              Payment: fmtUsd(row.payment),
              Principal: fmtUsd(row.principal),
              Interest: fmtUsd(row.interest),
              Balance: fmtUsd(row.balance),
            })),
          },
        },
      };
    },
  },
  {
    id: 'calc-bond-ytm',
    slug: 'bond-ytm',
    name: 'Bond Yield to Maturity Calculator',
    shortName: 'Bond YTM',
    category: 'bonds',
    pillar: 'brown',
    status: 'published',
    summary: 'Solve for a fixed-rate bond’s Yield to Maturity (YTM), current yield, Macaulay duration, and modified duration.',
    formulaDisplay: 'Price = Σ [ C / (1 + y/m)ᵗ ] + F / (1 + y/m)^(m·T)',
    variables: [
      { symbol: 'F', meaning: 'Par / face value of bond' },
      { symbol: 'C', meaning: 'Coupon payment per period' },
      { symbol: 'y', meaning: 'Annual Yield to Maturity (solved)' },
      { symbol: 'm', meaning: 'Coupon payments per year' },
    ],
    inputs: [
      { id: 'face', label: 'Face / Par Value (F)', type: 'number', defaultValue: '1000', prefix: '$', min: 100, step: 100 },
      { id: 'coupon', label: 'Annual Coupon Rate', type: 'number', defaultValue: '4.5', suffix: '%', min: 0, max: 30, step: 0.125 },
      { id: 'price', label: 'Current Market Price', type: 'number', defaultValue: '945', prefix: '$', min: 10, step: 5 },
      { id: 'years', label: 'Years to Maturity (T)', type: 'number', defaultValue: '7', suffix: 'yrs', min: 0.5, max: 50, step: 0.5 },
      {
        id: 'frequency',
        label: 'Coupon Frequency (m)',
        type: 'select',
        defaultValue: '2',
        options: [
          { label: 'Semi-annual (2/yr)', value: '2' },
          { label: 'Annual (1/yr)', value: '1' },
        ],
      },
    ],
    example: {
      title: 'Premium corporate bond',
      description: '$1,000 par bond with 6% coupon trading at $1,065 with 5 years remaining.',
      inputs: { face: '1000', coupon: '6', price: '1065', years: '5', frequency: '2' },
    },
    assumptions: [
      'Bond is held to maturity with no default and coupons reinvested at the YTM.',
      'Settlement occurs on a coupon date (no accrued interest adjustment).',
    ],
    relatedSlugs: ['present-value', 'irr', 'loan-amortisation'],
    compute: (raw) => {
      const f = parseNumber(raw.face, 'Face Value');
      const c = parseNumber(raw.coupon, 'Coupon Rate');
      const p = parseNumber(raw.price, 'Market Price');
      const t = parseNumber(raw.years, 'Years to Maturity');
      const m = parseNumber(raw.frequency, 'Coupon Frequency');
      if (!f.ok) return f;
      if (!c.ok) return c;
      if (!p.ok) return p;
      if (!t.ok) return t;
      if (!m.ok) return m;
      if (f.value <= 0 || p.value <= 0 || t.value <= 0 || c.value < 0) {
        return { ok: false, error: 'Face value, market price, and maturity must be positive; coupon rate must be non-negative.' };
      }

      const ytm = bondYieldToMaturity(f.value, c.value / 100, p.value, t.value, m.value);
      if (ytm === null) {
        return { ok: false, error: 'Unable to solve YTM within 0%–150%. Check price relative to face value.' };
      }
      const currentYield = (f.value * (c.value / 100)) / p.value;
      const dur = bondMacaulayDuration(f.value, c.value / 100, ytm, t.value, m.value);

      const priceCurve = [];
      for (let yPct = 1; yPct <= 12; yPct += 0.5) {
        priceCurve.push({ x: yPct, y: bondPrice(f.value, c.value / 100, yPct / 100, t.value, m.value) });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'ytm', label: 'Yield to Maturity (YTM)', value: ytm * 100, format: 'percent', primary: true, tone: 'accent' },
            { id: 'cy', label: 'Current Yield', value: currentYield * 100, format: 'percent' },
            { id: 'mac', label: 'Macaulay Duration', value: dur.macaulayYears, format: 'years' },
            { id: 'mod', label: 'Modified Duration', value: dur.modifiedYears, format: 'years' },
          ],
          steps: [
            { title: 'Periodic coupon payment', expression: `C = ${fmtUsd(f.value)} × ${c.value}% / ${m.value}`, result: fmtUsd((f.value * (c.value / 100)) / m.value) },
            { title: 'Solve YTM numerically', expression: `Price(y) = ${fmtUsd(p.value)}`, result: fmtPct(ytm, 3) },
            { title: 'Duration approximation', expression: 'ModDur = MacDur / (1 + y/m)', result: `${dur.modifiedYears.toFixed(3)} yrs` },
          ],
          interpretation: `Trading at a ${p.value < f.value ? 'discount' : p.value > f.value ? 'premium' : 'par'} price of ${fmtUsd(p.value)}, the bond offers a ${fmtPct(ytm, 2)} YTM. A +100 bps jump in yields would lower its price by roughly ${dur.modifiedYears.toFixed(2)}% (first-order duration estimate).`,
          warnings: [],
          chart: {
            kind: 'line',
            title: 'Bond Price–Yield Relationship (Convexity)',
            subtitle: 'Inverse, convex curve showing bond price across market yields',
            xLabel: 'Market Yield (%)',
            yFormat: 'currency',
            series: [{ id: 'price', label: 'Bond Price', color: 'var(--wda-brown)', data: priceCurve }],
          },
        },
      };
    },
  },
  {
    id: 'calc-dividend-yield',
    slug: 'dividend-yield',
    name: 'Dividend Yield Calculator',
    shortName: 'Dividend Yield',
    category: 'stocks',
    pillar: 'green',
    status: 'published',
    summary: 'Determine annual dividend yield, quarterly payout per share, and total annual cash income from an equity position.',
    formulaDisplay: 'Dividend Yield = (Annual Dividend per Share / Share Price) × 100%',
    variables: [
      { symbol: 'D₁', meaning: 'Annual dividend per share ($)' },
      { symbol: 'P₀', meaning: 'Current market price per share ($)' },
    ],
    inputs: [
      { id: 'dividend', label: 'Annual Dividend / Share', type: 'number', defaultValue: '3.60', prefix: '$', min: 0, step: 0.1 },
      { id: 'price', label: 'Share Price', type: 'number', defaultValue: '92.50', prefix: '$', min: 0.01, step: 1 },
      { id: 'shares', label: 'Shares Held', type: 'number', defaultValue: '150', min: 1, step: 10 },
    ],
    example: {
      title: 'Blue-chip dividend income check',
      description: '300 shares paying $2.40 annually trading at $68.00.',
      inputs: { dividend: '2.40', price: '68.00', shares: '300' },
    },
    assumptions: [
      'Assumes future annual dividends remain unchanged.',
      'Does not account for withholding taxes or dividend reinvestment.',
    ],
    relatedSlugs: ['pe-ratio', 'cagr', 'roi'],
    compute: (raw) => {
      const d = parseNumber(raw.dividend, 'Annual Dividend');
      const p = parseNumber(raw.price, 'Share Price');
      const s = parseNumber(raw.shares, 'Shares Held');
      if (!d.ok) return d;
      if (!p.ok) return p;
      if (!s.ok) return s;
      if (p.value <= 0 || d.value < 0 || s.value <= 0) {
        return { ok: false, error: 'Share price and shares must be positive; dividend must be non-negative.' };
      }

      const res = dividendYield(d.value, p.value, s.value);
      return {
        ok: true,
        result: {
          outputs: [
            { id: 'yield', label: 'Dividend Yield', value: res.yieldDecimal * 100, format: 'percent', primary: true, tone: 'positive' },
            { id: 'annual', label: 'Annual Cash Income', value: res.annualIncome, format: 'currency' },
            { id: 'quarterly', label: 'Quarterly Income', value: res.annualIncome / 4, format: 'currency' },
            { id: 'pos', label: 'Total Position Value', value: res.positionValue, format: 'currency' },
          ],
          steps: [
            { title: 'Divide annual dividend by price', expression: `${fmtUsd(d.value)} / ${fmtUsd(p.value)}`, result: fmtPct(res.yieldDecimal, 2) },
            { title: 'Multiply by shares owned', expression: `${fmtUsd(d.value)} × ${s.value} shares`, result: fmtUsd(res.annualIncome) },
          ],
          interpretation: `Your ${fmtUsd(res.positionValue)} position generates ${fmtUsd(res.annualIncome)} per year (${fmtPct(res.yieldDecimal, 2)} yield). Verify payout ratio sustainability alongside free cash flow.`,
          warnings: res.yieldDecimal > 0.1 ? ['Dividend yields above 10% can sometimes signal dividend-cut risk or a distressed share price.'] : [],
        },
      };
    },
  },
  {
    id: 'calc-pe-ratio',
    slug: 'pe-ratio',
    name: 'P/E Ratio Calculator',
    shortName: 'P/E Ratio',
    category: 'stocks',
    pillar: 'green',
    status: 'published',
    summary: 'Evaluate a stock’s Price-to-Earnings valuation multiple and reciprocal earnings yield from share price and EPS.',
    formulaDisplay: 'P/E = Share Price / EPS   |   Earnings Yield = EPS / Share Price',
    variables: [
      { symbol: 'P', meaning: 'Current share price ($)' },
      { symbol: 'EPS', meaning: 'Earnings per share (trailing or forward)' },
    ],
    inputs: [
      { id: 'price', label: 'Share Price', type: 'number', defaultValue: '165', prefix: '$', min: 0.01, step: 1 },
      { id: 'eps', label: 'Earnings Per Share (EPS)', type: 'number', defaultValue: '7.50', prefix: '$', step: 0.25 },
      { id: 'benchmark', label: 'Sector / Market Avg P/E', type: 'number', defaultValue: '20', suffix: '×', min: 1, step: 0.5 },
    ],
    example: {
      title: 'Value vs. sector multiple comparison',
      description: 'Compare a $84 share earning $5.60 EPS against a 19× sector average.',
      inputs: { price: '84', eps: '5.60', benchmark: '19' },
    },
    assumptions: [
      'EPS must be non-zero; negative EPS produces a negative, non-meaningful P/E multiple.',
      'Compare trailing P/E only with trailing benchmarks (or forward with forward).',
    ],
    relatedSlugs: ['dividend-yield', 'capm', 'wacc'],
    compute: (raw) => {
      const p = parseNumber(raw.price, 'Share Price');
      const e = parseNumber(raw.eps, 'EPS');
      const b = parseNumber(raw.benchmark, 'Benchmark P/E');
      if (!p.ok) return p;
      if (!e.ok) return e;
      if (!b.ok) return b;
      if (p.value <= 0 || e.value === 0) {
        return { ok: false, error: 'Share price must be positive and EPS cannot be zero.' };
      }

      const res = peRatio(p.value, e.value);
      const diffPct = ((res.pe - b.value) / b.value) * 100;

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'pe', label: 'P/E Ratio', value: res.pe, format: 'ratio', primary: true, tone: 'accent' },
            { id: 'ey', label: 'Earnings Yield', value: res.earningsYield * 100, format: 'percent' },
            { id: 'diff', label: 'Premium / (Discount) vs. Sector', value: diffPct, format: 'percent', tone: diffPct > 0 ? 'neutral' : 'positive' },
          ],
          steps: [
            { title: 'Price-to-Earnings ratio', expression: `${fmtUsd(p.value)} / ${fmtUsd(e.value)}`, result: `${res.pe.toFixed(2)}×` },
            { title: 'Earnings yield (reciprocal)', expression: `${fmtUsd(e.value)} / ${fmtUsd(p.value)}`, result: fmtPct(res.earningsYield, 2) },
          ],
          interpretation:
            e.value < 0
              ? `With negative EPS (${fmtUsd(e.value)}), the P/E ratio is not meaningful for relative valuation; consider EV/Sales or P/B instead.`
              : `Investors are paying ${res.pe.toFixed(2)} dollars for every dollar of earnings (${fmtPct(res.earningsYield, 2)} earnings yield), which is ${Math.abs(diffPct).toFixed(1)}% ${diffPct >= 0 ? 'above' : 'below'} the ${b.value}× sector benchmark.`,
          warnings: e.value < 0 ? ['Negative earnings invalidate standard P/E comparisons.'] : [],
          chart: {
            kind: 'bar',
            title: 'Valuation Multiple Comparison',
            bars: [
              { label: 'Company P/E', value: res.pe, color: 'var(--wda-blue)' },
              { label: 'Sector Benchmark', value: b.value, color: 'var(--wda-brown)' },
            ],
          },
        },
      };
    },
  },
  {
    id: 'calc-sharpe-ratio',
    slug: 'sharpe-ratio',
    name: 'Sharpe Ratio Calculator',
    shortName: 'Sharpe Ratio',
    category: 'portfolio-management',
    pillar: 'blue',
    status: 'published',
    summary: 'Quantify risk-adjusted excess return earned per unit of total portfolio volatility.',
    formulaDisplay: 'Sharpe = (Rₚ − R_f) / σₚ',
    variables: [
      { symbol: 'Rₚ', meaning: 'Annualised portfolio return' },
      { symbol: 'R_f', meaning: 'Risk-free benchmark rate' },
      { symbol: 'σₚ', meaning: 'Annualised portfolio standard deviation' },
    ],
    inputs: [
      { id: 'rp', label: 'Portfolio Return (Rₚ)', type: 'number', defaultValue: '11.5', suffix: '%', step: 0.25 },
      { id: 'rf', label: 'Risk-Free Rate (R_f)', type: 'number', defaultValue: '4.25', suffix: '%', step: 0.1 },
      { id: 'vol', label: 'Portfolio Volatility (σₚ)', type: 'number', defaultValue: '14', suffix: '%', min: 0.01, step: 0.25 },
    ],
    example: {
      title: '60/40 balanced portfolio evaluation',
      description: '8.8% annual return, 4.0% T-bill rate, 10.2% volatility.',
      inputs: { rp: '8.8', rf: '4.0', vol: '10.2' },
    },
    assumptions: [
      'Return and volatility inputs must share the same periodicity (annualised).',
      'Treats upside and downside volatility symmetrically.',
    ],
    relatedSlugs: ['portfolio-return', 'portfolio-variance', 'max-drawdown'],
    compute: (raw) => {
      const rp = parseNumber(raw.rp, 'Portfolio Return');
      const rf = parseNumber(raw.rf, 'Risk-Free Rate');
      const vol = parseNumber(raw.vol, 'Portfolio Volatility');
      if (!rp.ok) return rp;
      if (!rf.ok) return rf;
      if (!vol.ok) return vol;
      if (vol.value <= 0) return { ok: false, error: 'Volatility must be strictly greater than zero.' };

      const res = sharpeRatio(rp.value / 100, rf.value / 100, vol.value / 100);
      return {
        ok: true,
        result: {
          outputs: [
            { id: 'sharpe', label: 'Sharpe Ratio', value: res.sharpe, format: 'number', decimals: 3, primary: true, tone: res.sharpe >= 1 ? 'positive' : res.sharpe < 0 ? 'negative' : 'accent' },
            { id: 'excess', label: 'Excess Return (Rₚ − R_f)', value: res.excessReturn * 100, format: 'percent' },
          ],
          steps: [
            { title: 'Compute excess return', expression: `${rp.value}% − ${rf.value}%`, result: fmtPct(res.excessReturn, 2) },
            { title: 'Divide by volatility', expression: `${fmtPct(res.excessReturn, 2)} / ${vol.value}%`, result: res.sharpe.toFixed(4) },
          ],
          interpretation:
            res.sharpe >= 1.5
              ? `A Sharpe ratio of ${res.sharpe.toFixed(2)} indicates strong risk-adjusted outperformance.`
              : res.sharpe >= 0.5
                ? `A Sharpe ratio of ${res.sharpe.toFixed(2)} reflects moderate compensation per unit of total volatility.`
                : `A Sharpe ratio of ${res.sharpe.toFixed(2)} indicates weak or negative risk-adjusted return relative to the risk-free rate.`,
          warnings: ['Sharpe ratios assume normally distributed returns and can overstate attractiveness for skewed/fat-tailed strategies.'],
        },
      };
    },
  },
  {
    id: 'calc-portfolio-return',
    slug: 'portfolio-return',
    name: 'Portfolio Return Calculator',
    shortName: 'Portfolio Return',
    category: 'portfolio-management',
    pillar: 'blue',
    status: 'published',
    summary: 'Compute the weighted expected return of a multi-asset portfolio from asset allocations and expected returns.',
    formulaDisplay: 'E(Rₚ) = Σ (wᵢ × E(Rᵢ))',
    variables: [
      { symbol: 'wᵢ', meaning: 'Portfolio weight of asset i (%)' },
      { symbol: 'E(Rᵢ)', meaning: 'Expected return of asset i (%)' },
    ],
    inputs: [
      { id: 'weights', label: 'Asset Weights (%)', type: 'cashflows', defaultValue: '50, 30, 15, 5', helpText: 'Comma-separated weights summing to 100%.' },
      { id: 'returns', label: 'Expected Returns (%)', type: 'cashflows', defaultValue: '9.5, 4.8, 7.2, 3.8', helpText: 'Matching order to asset weights.' },
    ],
    example: {
      title: 'Classic 60/40 multi-asset mix',
      description: '60% Equities (10%), 30% Bonds (4.5%), 10% Cash (3.5%).',
      inputs: { weights: '60, 30, 10', returns: '10, 4.5, 3.5' },
    },
    assumptions: [
      'Weights should sum to 100% (unlevered long-only portfolio).',
      'Returns represent consistent time-horizon expectations.',
    ],
    relatedSlugs: ['portfolio-variance', 'sharpe-ratio', 'capm'],
    compute: (raw) => {
      const ws = parseNumberSeries(raw.weights, 'Asset Weights', 2);
      const rs = parseNumberSeries(raw.returns, 'Expected Returns', 2);
      if (!ws.ok) return ws;
      if (!rs.ok) return rs;
      if (ws.values.length !== rs.values.length) {
        return { ok: false, error: `Asset Weights (${ws.values.length}) and Expected Returns (${rs.values.length}) must contain the same number of entries.` };
      }

      const wDec = ws.values.map((w) => w / 100);
      const rDec = rs.values.map((r) => r / 100);
      const res = portfolioReturn(wDec, rDec);

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'er', label: 'Expected Portfolio Return', value: res.expectedReturn * 100, format: 'percent', primary: true, tone: 'accent' },
            { id: 'wsum', label: 'Sum of Weights', value: res.totalWeight * 100, format: 'percent', tone: Math.abs(res.totalWeight - 1) > 0.001 ? 'negative' : 'positive' },
          ],
          steps: ws.values.map((w, i) => ({
            title: `Asset ${i + 1} contribution`,
            expression: `${w.toFixed(1)}% × ${rs.values[i].toFixed(2)}%`,
            result: `${((w / 100) * rs.values[i]).toFixed(3)}%`,
          })),
          interpretation: `Based on the supplied allocations, the weighted expected portfolio return is ${fmtPct(res.expectedReturn, 2)}. Pair with portfolio variance to assess diversification risk.`,
          warnings: Math.abs(res.totalWeight - 1) > 0.005 ? [`Weights sum to ${fmtPct(res.totalWeight, 1)} instead of 100.0%. Confirm whether leverage or cash is intended.`] : [],
          chart: {
            kind: 'donut',
            title: 'Portfolio Allocation Weights',
            slices: ws.values.map((w, i) => ({
              id: `asset-${i + 1}`,
              label: `Asset ${i + 1} (${w}%)`,
              value: Math.max(0, w),
            })),
          },
        },
      };
    },
  },
  {
    id: 'calc-portfolio-variance',
    slug: 'portfolio-variance',
    name: 'Portfolio Variance Calculator',
    shortName: 'Portfolio Variance',
    category: 'portfolio-management',
    pillar: 'blue',
    status: 'published',
    summary: 'Measure variance, volatility, covariance, and diversification benefit for a two-asset portfolio.',
    formulaDisplay: 'σₚ² = w₁²σ₁² + w₂²σ₂² + 2·w₁·w₂·ρ·σ₁·σ₂',
    variables: [
      { symbol: 'w₁, w₂', meaning: 'Asset weights (decimals)' },
      { symbol: 'σ₁, σ₂', meaning: 'Asset standard deviations' },
      { symbol: 'ρ', meaning: 'Correlation coefficient (−1 to +1)' },
    ],
    inputs: [
      { id: 'w1', label: 'Asset 1 Weight', type: 'number', defaultValue: '60', suffix: '%', min: 0, max: 100, step: 5 },
      { id: 'vol1', label: 'Asset 1 Volatility (σ₁)', type: 'number', defaultValue: '16', suffix: '%', min: 0, step: 0.5 },
      { id: 'vol2', label: 'Asset 2 Volatility (σ₂)', type: 'number', defaultValue: '7', suffix: '%', min: 0, step: 0.5 },
      { id: 'corr', label: 'Correlation (ρ)', type: 'number', defaultValue: '0.2', min: -1, max: 1, step: 0.05 },
    ],
    example: {
      title: 'Diversification effect of negative correlation',
      description: '60% equity (18% vol), 40% Treasury bond (8% vol) with ρ = −0.25.',
      inputs: { w1: '60', vol1: '18', vol2: '8', corr: '-0.25' },
    },
    assumptions: [
      'Two-asset fully invested portfolio (w₂ = 100% − w₁).',
      'Volatilities and correlation are stationary over the analysis period.',
    ],
    relatedSlugs: ['portfolio-return', 'sharpe-ratio', 'value-at-risk'],
    compute: (raw) => {
      const w1p = parseNumber(raw.w1, 'Asset 1 Weight');
      const v1 = parseNumber(raw.vol1, 'Asset 1 Volatility');
      const v2 = parseNumber(raw.vol2, 'Asset 2 Volatility');
      const rho = parseNumber(raw.corr, 'Correlation');
      if (!w1p.ok) return w1p;
      if (!v1.ok) return v1;
      if (!v2.ok) return v2;
      if (!rho.ok) return rho;
      if (w1p.value < 0 || w1p.value > 100 || rho.value < -1 || rho.value > 1 || v1.value < 0 || v2.value < 0) {
        return { ok: false, error: 'Weight must be 0–100%, correlation must be −1 to +1, and volatilities must be non-negative.' };
      }

      const w1 = w1p.value / 100;
      const w2 = 1 - w1;
      const res = twoAssetPortfolioRisk(w1, w2, v1.value / 100, v2.value / 100, rho.value);

      const corrCurve = [];
      for (let r = -1; r <= 1.001; r += 0.2) {
        corrCurve.push({
          x: Number(r.toFixed(1)),
          y: twoAssetPortfolioRisk(w1, w2, v1.value / 100, v2.value / 100, r).volatility * 100,
        });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'vol', label: 'Portfolio Volatility (σₚ)', value: res.volatility * 100, format: 'percent', primary: true, tone: 'accent' },
            { id: 'var', label: 'Portfolio Variance (σₚ²)', value: res.variance, format: 'number', decimals: 5 },
            { id: 'benefit', label: 'Diversification Reduction', value: res.diversificationBenefit * 100, format: 'percent', tone: 'positive' },
          ],
          steps: [
            { title: 'Weight allocation', expression: `w₁ = ${w1.toFixed(2)}, w₂ = 1 − w₁`, result: `w₂ = ${w2.toFixed(2)}` },
            { title: 'Covariance term', expression: `Cov = ${rho.value} × ${(v1.value / 100).toFixed(2)} × ${(v2.value / 100).toFixed(2)}`, result: res.covariance.toFixed(5) },
            { title: 'Standard deviation', expression: `σₚ = √(${res.variance.toFixed(6)})`, result: fmtPct(res.volatility, 2) },
          ],
          interpretation: `Combining the two assets with correlation ρ = ${rho.value} reduces portfolio volatility from the naive weighted average (${fmtPct(res.weightedAvgVol, 2)}) down to ${fmtPct(res.volatility, 2)} — a diversification benefit of ${fmtPct(res.diversificationBenefit, 2)}.`,
          warnings: [],
          chart: {
            kind: 'line',
            title: 'Portfolio Volatility vs. Correlation (ρ)',
            subtitle: 'Lower correlation unlocks stronger diversification benefit',
            xLabel: 'Correlation (ρ)',
            yFormat: 'percent',
            series: [{ id: 'vol-curve', label: 'Portfolio Volatility (%)', color: 'var(--wda-blue)', data: corrCurve }],
          },
        },
      };
    },
  },
  {
    id: 'calc-black-scholes',
    slug: 'black-scholes',
    name: 'Black-Scholes Option Pricing Calculator',
    shortName: 'Black-Scholes',
    category: 'derivatives',
    pillar: 'blue',
    status: 'published',
    summary: 'Price European call and put options analytically and compute first-order Greeks (Delta, Gamma, Vega, Theta, Rho).',
    formulaDisplay: 'C = S·e^(-qT)·N(d₁) − K·e^(-rT)·N(d₂)',
    variables: [
      { symbol: 'S / K', meaning: 'Spot underlying price / Strike price' },
      { symbol: 'T', meaning: 'Time to expiration (years)' },
      { symbol: 'σ', meaning: 'Implied annual volatility' },
      { symbol: 'r / q', meaning: 'Risk-free rate / Dividend yield' },
    ],
    inputs: [
      { id: 'spot', label: 'Underlying Spot Price (S)', type: 'number', defaultValue: '100', prefix: '$', min: 0.01, step: 1 },
      { id: 'strike', label: 'Strike Price (K)', type: 'number', defaultValue: '105', prefix: '$', min: 0.01, step: 1 },
      { id: 'time', label: 'Time to Expiry (Years)', type: 'number', defaultValue: '0.5', suffix: 'yrs', min: 0.01, max: 20, step: 0.05 },
      { id: 'vol', label: 'Volatility (σ)', type: 'number', defaultValue: '24', suffix: '%', min: 0.1, max: 300, step: 1 },
      { id: 'rf', label: 'Risk-Free Rate (r)', type: 'number', defaultValue: '4.5', suffix: '%', min: -5, max: 30, step: 0.25 },
      { id: 'div', label: 'Dividend Yield (q)', type: 'number', defaultValue: '1.0', suffix: '%', min: 0, max: 20, step: 0.25 },
    ],
    example: {
      title: 'At-the-money 1-year call & put',
      description: 'S = $150, K = $150, 1 year, 28% implied volatility, 4.25% rate.',
      inputs: { spot: '150', strike: '150', time: '1', vol: '28', rf: '4.25', div: '0.5' },
    },
    assumptions: [
      'European-style exercise only (no early exercise before expiration).',
      'Constant volatility, risk-free rate, and continuous dividend yield.',
      'Underlying price follows geometric Brownian motion (log-normal distribution).',
    ],
    relatedSlugs: ['value-at-risk', 'portfolio-variance', 'capm'],
    compute: (raw) => {
      const s = parseNumber(raw.spot, 'Spot Price');
      const k = parseNumber(raw.strike, 'Strike Price');
      const t = parseNumber(raw.time, 'Time to Expiry');
      const v = parseNumber(raw.vol, 'Volatility');
      const r = parseNumber(raw.rf, 'Risk-Free Rate');
      const q = parseNumber(raw.div, 'Dividend Yield');
      if (!s.ok) return s;
      if (!k.ok) return k;
      if (!t.ok) return t;
      if (!v.ok) return v;
      if (!r.ok) return r;
      if (!q.ok) return q;
      if (s.value <= 0 || k.value <= 0 || t.value <= 0 || v.value <= 0) {
        return { ok: false, error: 'Spot, strike, time to expiry, and volatility must all be strictly positive.' };
      }

      const res = blackScholes(s.value, k.value, t.value, r.value / 100, v.value / 100, q.value / 100);
      const minS = Math.max(1, k.value * 0.6);
      const maxS = k.value * 1.4;
      const step = (maxS - minS) / 24;
      const callPayoff = [];
      const putPayoff = [];
      for (let px = minS; px <= maxS + 0.01; px += step) {
        callPayoff.push({ x: px, y: Math.max(0, px - k.value) - res.callPrice });
        putPayoff.push({ x: px, y: Math.max(0, k.value - px) - res.putPrice });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'call', label: 'European Call Price', value: res.callPrice, format: 'currency', primary: true, tone: 'positive' },
            { id: 'put', label: 'European Put Price', value: res.putPrice, format: 'currency', primary: true, tone: 'accent' },
            { id: 'delta-c', label: 'Call Delta (Δ)', value: res.callDelta, format: 'number', decimals: 4 },
            { id: 'gamma', label: 'Gamma (Γ)', value: res.gamma, format: 'number', decimals: 4 },
            { id: 'vega', label: 'Vega (per 1% σ)', value: res.vega, format: 'currency' },
            { id: 'theta-c', label: 'Call Theta (per day)', value: res.callTheta, format: 'currency' },
          ],
          steps: [
            { title: 'Compute d₁ & d₂', expression: 'd₁ = [ln(S/K) + (r − q + σ²/2)T] / (σ√T)', result: `d₁ = ${res.d1.toFixed(4)}, d₂ = ${res.d2.toFixed(4)}` },
            { title: 'Call option fair value', expression: 'C = S·e^(-qT)N(d₁) − K·e^(-rT)N(d₂)', result: fmtUsd(res.callPrice) },
            { title: 'Put option (put-call parity)', expression: 'P = K·e^(-rT)N(−d₂) − S·e^(-qT)N(−d₁)', result: fmtUsd(res.putPrice) },
          ],
          interpretation: `At expiry, the call position breaks even at ${fmtUsd(k.value + res.callPrice)} and the put breaks even at ${fmtUsd(Math.max(0, k.value - res.putPrice))}. Put Delta is ${res.putDelta.toFixed(4)}.`,
          warnings: ['Model prices do not reflect fat tails, volatility smiles, or discrete dividend jumps seen in live options markets.'],
          chart: {
            kind: 'payoff',
            title: 'Expiry Profit & Loss Payoff Diagram',
            subtitle: 'Net profit/loss per share at expiration after option premium',
            xLabel: 'Underlying Price at Expiry ($)',
            yFormat: 'currency',
            series: [
              { id: 'call-pnl', label: 'Long Call P&L', color: 'var(--wda-green)', data: callPayoff },
              { id: 'put-pnl', label: 'Long Put P&L', color: 'var(--wda-blue)', dashArray: '5,3', data: putPayoff },
            ],
          },
        },
      };
    },
  },
  {
    id: 'calc-max-drawdown',
    slug: 'max-drawdown',
    name: 'Maximum Drawdown Calculator',
    shortName: 'Max Drawdown',
    category: 'risk-management',
    pillar: 'blue',
    status: 'published',
    summary: 'Compute the largest peak-to-trough percentage decline across a portfolio equity curve or asset price series.',
    formulaDisplay: 'MDD = minₜ [ (Vₜ − Peakₜ) / Peakₜ ]',
    variables: [
      { symbol: 'Vₜ', meaning: 'Portfolio value at observation t' },
      { symbol: 'Peakₜ', meaning: 'Running historical maximum up to t' },
    ],
    inputs: [
      {
        id: 'values',
        label: 'Portfolio / Price Series',
        type: 'cashflows',
        defaultValue: '100, 108, 115, 112, 98, 86, 91, 95, 104, 118, 124',
        helpText: 'Chronological comma-separated values or index prices.',
      },
    ],
    example: {
      title: 'Severe equity market drawdown',
      description: 'Index falling from 140 peak down to 84 trough before recovering.',
      inputs: { values: '100, 120, 140, 128, 102, 84, 96, 112, 130, 145' },
    },
    assumptions: [
      'Observations are ordered chronologically from oldest to newest.',
      'Values must be non-negative.',
    ],
    relatedSlugs: ['value-at-risk', 'sharpe-ratio', 'portfolio-variance'],
    compute: (raw) => {
      const vs = parseNumberSeries(raw.values, 'Price Series', 2);
      if (!vs.ok) return vs;
      if (vs.values.some((v) => v < 0)) {
        return { ok: false, error: 'Series values must be non-negative.' };
      }

      const res = maximumDrawdown(vs.values);
      const totalReturn = vs.values[0] > 0 ? (vs.values[vs.values.length - 1] - vs.values[0]) / vs.values[0] : 0;
      const recoveryNeeded = res.troughValue > 0 ? (res.peakValue / res.troughValue) - 1 : 0;

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'mdd', label: 'Maximum Drawdown (MDD)', value: res.maxDrawdownDecimal * 100, format: 'percent', primary: true, tone: 'negative' },
            { id: 'peak', label: 'Peak Value', value: res.peakValue, format: 'number', decimals: 2 },
            { id: 'trough', label: 'Trough Value', value: res.troughValue, format: 'number', decimals: 2 },
            { id: 'recovery', label: 'Gain Needed to Recover Peak', value: recoveryNeeded * 100, format: 'percent' },
          ],
          steps: [
            { title: 'Identify worst peak-to-trough', expression: `Peak #${res.peakIndex + 1} (${res.peakValue}) → Trough #${res.troughIndex + 1} (${res.troughValue})`, result: fmtPct(res.maxDrawdownDecimal, 2) },
            { title: 'Required recovery return', expression: `(${res.peakValue} / ${res.troughValue}) − 1`, result: fmtPct(recoveryNeeded, 2) },
          ],
          interpretation: `The steepest decline was ${fmtPct(res.maxDrawdownDecimal, 2)} (from ${res.peakValue} to ${res.troughValue}). Recovering from that loss requires a +${fmtPct(recoveryNeeded, 2)} rebound. Overall period return was ${fmtPct(totalReturn, 2)}.`,
          warnings: [],
          chart: {
            kind: 'drawdown',
            title: 'Underwater Drawdown Curve (%)',
            subtitle: 'Percentage below the running historical high at each observation',
            xLabel: 'Observation',
            yFormat: 'percent',
            series: [
              {
                id: 'dd',
                label: 'Drawdown (%)',
                color: 'var(--negative)',
                data: res.drawdownSeries.map((d, idx) => ({ x: idx + 1, y: d * 100 })),
              },
            ],
          },
        },
      };
    },
  },
  {
    id: 'calc-value-at-risk',
    slug: 'value-at-risk',
    name: 'Value at Risk (VaR) Calculator',
    shortName: 'Value at Risk',
    category: 'risk-management',
    pillar: 'blue',
    status: 'published',
    summary: 'Estimate parametric Value at Risk (VaR) and Expected Shortfall (CVaR) under a normal return distribution.',
    formulaDisplay: 'VaR = V × max(0, z·σ·√h − μ·h)',
    variables: [
      { symbol: 'V', meaning: 'Portfolio market value ($)' },
      { symbol: 'z', meaning: 'Standard normal quantile for confidence level' },
      { symbol: 'σ', meaning: 'Daily return volatility (%)' },
      { symbol: 'h', meaning: 'Holding horizon in trading days' },
    ],
    inputs: [
      { id: 'value', label: 'Portfolio Value (V)', type: 'number', defaultValue: '1000000', prefix: '$', min: 1, step: 10000 },
      { id: 'mean', label: 'Expected Daily Return (μ)', type: 'number', defaultValue: '0.04', suffix: '%', step: 0.01 },
      { id: 'vol', label: 'Daily Volatility (σ)', type: 'number', defaultValue: '1.2', suffix: '%', min: 0.01, step: 0.1 },
      {
        id: 'confidence',
        label: 'Confidence Level',
        type: 'select',
        defaultValue: '0.95',
        options: [
          { label: '90% (z = 1.282)', value: '0.9' },
          { label: '95% (z = 1.645)', value: '0.95' },
          { label: '99% (z = 2.326)', value: '0.99' },
        ],
      },
      { id: 'horizon', label: 'Horizon (Trading Days)', type: 'number', defaultValue: '10', suffix: 'days', min: 1, max: 252, step: 1 },
    ],
    example: {
      title: '1-day 99% institutional VaR',
      description: '$5,000,000 equity desk with 1.5% daily volatility at 99% confidence.',
      inputs: { value: '5000000', mean: '0.03', vol: '1.5', confidence: '0.99', horizon: '1' },
    },
    assumptions: [
      'Parametric (variance-covariance) VaR assumes normally distributed returns.',
      'Volatility scales with the square root of time (i.i.d. daily returns).',
      'Does not capture extreme black-swan kurtosis or liquidity squeezes.',
    ],
    relatedSlugs: ['max-drawdown', 'portfolio-variance', 'sharpe-ratio'],
    compute: (raw) => {
      const val = parseNumber(raw.value, 'Portfolio Value');
      const mu = parseNumber(raw.mean, 'Daily Return');
      const vol = parseNumber(raw.vol, 'Daily Volatility');
      const conf = Number(raw.confidence) as 0.9 | 0.95 | 0.99;
      const h = parseNumber(raw.horizon, 'Horizon');
      if (!val.ok) return val;
      if (!mu.ok) return mu;
      if (!vol.ok) return vol;
      if (!h.ok) return h;
      if (val.value <= 0 || vol.value <= 0 || h.value < 1) {
        return { ok: false, error: 'Portfolio value, volatility, and horizon must be strictly positive.' };
      }

      const res = parametricVar(val.value, mu.value / 100, vol.value / 100, conf, h.value);
      return {
        ok: true,
        result: {
          outputs: [
            { id: 'var-usd', label: `${Math.round(conf * 100)}% VaR (${h.value}d)`, value: res.varDollar, format: 'currency', primary: true, tone: 'negative' },
            { id: 'var-pct', label: 'VaR (% of Portfolio)', value: res.varPercent * 100, format: 'percent' },
            { id: 'cvar-usd', label: 'Expected Shortfall (CVaR)', value: res.cvarDollar, format: 'currency', tone: 'negative' },
            { id: 'h-vol', label: 'Horizon Volatility', value: res.horizonVol * 100, format: 'percent' },
          ],
          steps: [
            { title: 'Scale volatility by √h', expression: `${vol.value}% × √${h.value}`, result: fmtPct(res.horizonVol, 3) },
            { title: 'Parametric VaR loss threshold', expression: `z=${res.zScore.toFixed(3)} → ${fmtPct(res.varPercent, 2)} × ${fmtUsd(val.value, 0)}`, result: fmtUsd(res.varDollar) },
            { title: 'Normal Expected Shortfall', expression: 'Average loss beyond VaR cutoff', result: fmtUsd(res.cvarDollar) },
          ],
          interpretation: `With ${Math.round(conf * 100)}% statistical confidence, portfolio losses over ${h.value} trading days are not expected to exceed ${fmtUsd(res.varDollar)} (${fmtPct(res.varPercent, 2)}). If that threshold is breached, the average tail loss (Expected Shortfall) is ${fmtUsd(res.cvarDollar)}.`,
          warnings: ['Normal-distribution VaR systematically underestimates tail risk during market crashes. Complement with stress testing and historical simulation.'],
          chart: {
            kind: 'bar',
            title: 'Parametric Loss Thresholds',
            yFormat: 'currency',
            bars: [
              { label: `${Math.round(conf * 100)}% VaR`, value: res.varDollar, color: 'var(--wda-brown)' },
              { label: 'Expected Shortfall (CVaR)', value: res.cvarDollar, color: 'var(--negative)' },
            ],
          },
        },
      };
    },
  },
];
