import type { CalculatorDefinition } from '@/lib/types';
import { fmtPct, fmtUsd, parseNumber, parseNumberSeries } from './helpers';
import {
  cagr,
  capm,
  compoundInterest,
  futureValue,
  irr,
  npv,
  presentValue,
  roi,
  simpleInterest,
  wacc,
} from './math';

export const CALCULATORS_PART_1: CalculatorDefinition[] = [
  {
    id: 'calc-simple-interest',
    slug: 'simple-interest',
    name: 'Simple Interest Calculator',
    shortName: 'Simple Interest',
    category: 'financial-mathematics',
    pillar: 'blue',
    status: 'published',
    summary: 'Compute linear interest earned on a principal balance over a fixed number of years without compounding.',
    formulaDisplay: 'I = P × r × t   |   A = P + I = P(1 + r·t)',
    variables: [
      { symbol: 'P', meaning: 'Initial principal amount ($)' },
      { symbol: 'r', meaning: 'Annual nominal interest rate (decimal)' },
      { symbol: 't', meaning: 'Time period in years' },
      { symbol: 'I', meaning: 'Total interest accrued' },
    ],
    inputs: [
      { id: 'principal', label: 'Principal (P)', type: 'number', defaultValue: '10000', prefix: '$', min: 0, step: 100 },
      { id: 'rate', label: 'Annual Interest Rate', type: 'number', defaultValue: '6', suffix: '%', min: 0, max: 200, step: 0.1 },
      { id: 'years', label: 'Time Period (Years)', type: 'number', defaultValue: '5', suffix: 'yrs', min: 0.01, max: 100, step: 0.5 },
    ],
    example: {
      title: '5-year treasury note benchmark',
      description: '$25,000 placed at 4.5% simple annual interest for 3 years.',
      inputs: { principal: '25000', rate: '4.5', years: '3' },
    },
    assumptions: [
      'Interest is calculated strictly on the original principal balance.',
      'No reinvestment or compounding of intermediate interest payments.',
      'Annual rate is expressed as a percentage and converted to decimal internally.',
    ],
    relatedSlugs: ['compound-interest', 'future-value', 'present-value'],
    compute: (raw) => {
      const p = parseNumber(raw.principal, 'Principal');
      const r = parseNumber(raw.rate, 'Annual Interest Rate');
      const t = parseNumber(raw.years, 'Time Period');
      if (!p.ok) return p;
      if (!r.ok) return r;
      if (!t.ok) return t;
      if (p.value < 0 || r.value < 0 || t.value <= 0) {
        return { ok: false, error: 'Principal and rate must be non-negative, and time period must be greater than zero.' };
      }

      const rateDec = r.value / 100;
      const res = simpleInterest(p.value, rateDec, t.value);
      const yearlyPoints = [];
      const stepsCount = Math.min(40, Math.ceil(t.value));
      for (let y = 0; y <= stepsCount; y++) {
        const yr = y === stepsCount ? t.value : y;
        yearlyPoints.push({ x: yr, y: simpleInterest(p.value, rateDec, yr).total });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'total', label: 'Total Ending Amount', value: res.total, format: 'currency', primary: true, tone: 'accent' },
            { id: 'interest', label: 'Total Interest Earned', value: res.interest, format: 'currency', tone: 'positive' },
            { id: 'growth', label: 'Cumulative Return', value: p.value > 0 ? (res.interest / p.value) * 100 : 0, format: 'percent' },
          ],
          steps: [
            { title: 'Convert rate to decimal', expression: `r = ${r.value}% / 100`, result: `${rateDec.toFixed(6)}` },
            { title: 'Calculate simple interest', expression: `I = ${fmtUsd(p.value)} × ${rateDec.toFixed(4)} × ${t.value}`, result: fmtUsd(res.interest) },
            { title: 'Add to initial principal', expression: `A = ${fmtUsd(p.value)} + ${fmtUsd(res.interest)}`, result: fmtUsd(res.total) },
          ],
          interpretation: `At ${r.value.toFixed(2)}% simple interest, a principal of ${fmtUsd(p.value)} generates ${fmtUsd(res.interest / t.value)} per year, growing linearly to ${fmtUsd(res.total)} after ${t.value} years.`,
          warnings: r.value > 25 ? ['Interest rate above 25% is unusually high for conventional savings or lending instruments.'] : [],
          chart: {
            kind: 'line',
            title: 'Linear Balance Growth',
            subtitle: 'Ending value grows by a constant dollar amount each year',
            xLabel: 'Years',
            yFormat: 'currency',
            series: [{ id: 'balance', label: 'Total Balance', color: 'var(--wda-blue)', data: yearlyPoints }],
          },
        },
      };
    },
  },
  {
    id: 'calc-compound-interest',
    slug: 'compound-interest',
    name: 'Compound Interest Calculator',
    shortName: 'Compound Interest',
    category: 'financial-mathematics',
    pillar: 'green',
    status: 'published',
    featured: true,
    summary: 'Project wealth accumulation with periodic compounding, optional recurring contributions, and effective annual rate.',
    formulaDisplay: 'A = P(1 + r/n)^(n·t) + PMT × [((1 + r/n)^(n·t) − 1) / (r/n)]',
    variables: [
      { symbol: 'P', meaning: 'Initial principal' },
      { symbol: 'r', meaning: 'Annual nominal rate (decimal)' },
      { symbol: 'n', meaning: 'Compounding frequency per year' },
      { symbol: 't', meaning: 'Investment horizon (years)' },
      { symbol: 'PMT', meaning: 'Contribution per compounding period' },
    ],
    inputs: [
      { id: 'principal', label: 'Initial Principal (P)', type: 'number', defaultValue: '10000', prefix: '$', min: 0, step: 500 },
      { id: 'rate', label: 'Annual Nominal Rate', type: 'number', defaultValue: '7', suffix: '%', min: 0, max: 100, step: 0.25 },
      { id: 'years', label: 'Years to Grow (t)', type: 'number', defaultValue: '20', suffix: 'yrs', min: 1, max: 80, step: 1 },
      {
        id: 'frequency',
        label: 'Compounding Frequency (n)',
        type: 'select',
        defaultValue: '12',
        options: [
          { label: 'Annually (1/yr)', value: '1' },
          { label: 'Semi-annually (2/yr)', value: '2' },
          { label: 'Quarterly (4/yr)', value: '4' },
          { label: 'Monthly (12/yr)', value: '12' },
          { label: 'Daily (365/yr)', value: '365' },
        ],
      },
      { id: 'contribution', label: 'Contribution per Period (PMT)', type: 'number', defaultValue: '250', prefix: '$', min: 0, step: 50, helpText: 'Added at the end of each compounding period.' },
    ],
    example: {
      title: 'Long-term retirement accumulation',
      description: '$15,000 invested at 8% compounded monthly with $400/month for 25 years.',
      inputs: { principal: '15000', rate: '8', years: '25', frequency: '12', contribution: '400' },
    },
    assumptions: [
      'Constant nominal annual return across the full horizon.',
      'Recurring contributions occur at the end of each compounding period (ordinary annuity).',
      'Excludes taxes, investment fees, and inflation adjustments.',
    ],
    relatedSlugs: ['simple-interest', 'future-value', 'cagr'],
    compute: (raw) => {
      const p = parseNumber(raw.principal, 'Initial Principal');
      const r = parseNumber(raw.rate, 'Annual Nominal Rate');
      const t = parseNumber(raw.years, 'Years to Grow');
      const n = parseNumber(raw.frequency, 'Compounding Frequency');
      const pmt = parseNumber(raw.contribution, 'Contribution per Period');
      if (!p.ok) return p;
      if (!r.ok) return r;
      if (!t.ok) return t;
      if (!n.ok) return n;
      if (!pmt.ok) return pmt;
      if (p.value < 0 || pmt.value < 0 || r.value < 0 || t.value <= 0 || n.value <= 0) {
        return { ok: false, error: 'Amounts and rate must be non-negative; years and frequency must be positive.' };
      }

      const rateDec = r.value / 100;
      const res = compoundInterest(p.value, rateDec, t.value, n.value, pmt.value);

      const balancePoints = [];
      const principalPoints = [];
      for (let y = 0; y <= Math.ceil(t.value); y++) {
        const yr = y > t.value ? t.value : y;
        const step = compoundInterest(p.value, rateDec, yr, n.value, pmt.value);
        balancePoints.push({ x: yr, y: step.futureValue });
        principalPoints.push({ x: yr, y: step.totalContributions });
      }

      const interestShare = res.futureValue > 0 ? (res.totalInterest / res.futureValue) * 100 : 0;

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'fv', label: 'Ending Portfolio Value', value: res.futureValue, format: 'currency', primary: true, tone: 'positive' },
            { id: 'contrib', label: 'Total Principal Contributed', value: res.totalContributions, format: 'currency' },
            { id: 'interest', label: 'Total Compound Interest', value: res.totalInterest, format: 'currency', tone: 'accent' },
            { id: 'ear', label: 'Effective Annual Rate (EAR)', value: res.effectiveAnnualRate * 100, format: 'percent', decimals: 3 },
          ],
          steps: [
            { title: 'Periodic rate & periods', expression: `i = ${rateDec.toFixed(4)} / ${n.value}, N = ${t.value} × ${n.value}`, result: `i = ${(rateDec / n.value * 100).toFixed(4)}%, N = ${t.value * n.value}` },
            { title: 'Future value of initial principal', expression: `FV_P = ${fmtUsd(p.value)} × (1 + i)^N`, result: fmtUsd(res.principalFuture) },
            { title: 'Future value of contributions', expression: `FV_PMT = ${fmtUsd(pmt.value)} × ((1+i)^N − 1)/i`, result: fmtUsd(res.contributionFuture) },
            { title: 'Effective annual rate', expression: `EAR = (1 + ${rateDec.toFixed(4)}/${n.value})^${n.value} − 1`, result: fmtPct(res.effectiveAnnualRate, 3) },
          ],
          interpretation: `After ${t.value} years, your balance reaches ${fmtUsd(res.futureValue)}. Compound interest accounts for ${interestShare.toFixed(1)}% of the ending value, while your contributions represent ${(100 - interestShare).toFixed(1)}%.`,
          warnings: [
            ...(r.value > 18 ? ['Sustaining nominal annual returns above 18% over long horizons is historically rare.'] : []),
            ...(n.value === 365 && pmt.value > 0 ? ['Note: with daily compounding, the contribution field is added every day (365 times/year).'] : []),
          ],
          chart: {
            kind: 'line',
            title: 'Compounded Balance vs. Cumulative Contributions',
            subtitle: 'The gap between the two curves represents accumulated compound interest',
            xLabel: 'Years',
            yFormat: 'currency',
            series: [
              { id: 'total', label: 'Total Balance', color: 'var(--wda-green)', data: balancePoints },
              { id: 'contrib', label: 'Total Contributions', color: 'var(--wda-brown)', dashArray: '5,3', data: principalPoints },
            ],
          },
        },
      };
    },
  },
  {
    id: 'calc-present-value',
    slug: 'present-value',
    name: 'Present Value Calculator',
    shortName: 'Present Value',
    category: 'financial-mathematics',
    pillar: 'blue',
    status: 'published',
    summary: 'Discount a known future sum back to today’s equivalent value using a required rate of return.',
    formulaDisplay: 'PV = FV / (1 + r/n)^(n·t)',
    variables: [
      { symbol: 'FV', meaning: 'Future cash value ($)' },
      { symbol: 'r', meaning: 'Annual discount rate (decimal)' },
      { symbol: 't', meaning: 'Years until receipt' },
      { symbol: 'n', meaning: 'Compounding periods per year' },
    ],
    inputs: [
      { id: 'fv', label: 'Future Value (FV)', type: 'number', defaultValue: '50000', prefix: '$', min: 0, step: 1000 },
      { id: 'rate', label: 'Annual Discount Rate', type: 'number', defaultValue: '6', suffix: '%', min: 0, max: 100, step: 0.25 },
      { id: 'years', label: 'Years in Future (t)', type: 'number', defaultValue: '10', suffix: 'yrs', min: 0.1, max: 100, step: 1 },
      {
        id: 'frequency',
        label: 'Compounding Frequency (n)',
        type: 'select',
        defaultValue: '1',
        options: [
          { label: 'Annually (1/yr)', value: '1' },
          { label: 'Semi-annually (2/yr)', value: '2' },
          { label: 'Quarterly (4/yr)', value: '4' },
          { label: 'Monthly (12/yr)', value: '12' },
        ],
      },
    ],
    example: {
      title: 'Valuation of a deferred $100,000 payment',
      description: 'Present value of $100,000 received in 8 years at a 7% discount rate.',
      inputs: { fv: '100000', rate: '7', years: '8', frequency: '1' },
    },
    assumptions: [
      'Discount rate remains constant over the entire discounting horizon.',
      'Single lump-sum cash flow received exactly at time t.',
    ],
    relatedSlugs: ['future-value', 'npv', 'bond-ytm'],
    compute: (raw) => {
      const fv = parseNumber(raw.fv, 'Future Value');
      const r = parseNumber(raw.rate, 'Discount Rate');
      const t = parseNumber(raw.years, 'Years');
      const n = parseNumber(raw.frequency, 'Frequency');
      if (!fv.ok) return fv;
      if (!r.ok) return r;
      if (!t.ok) return t;
      if (!n.ok) return n;
      if (fv.value < 0 || r.value < 0 || t.value <= 0 || n.value <= 0) {
        return { ok: false, error: 'Future value and rate must be non-negative; years and frequency must be positive.' };
      }

      const rateDec = r.value / 100;
      const pv = presentValue(fv.value, rateDec, t.value, n.value);
      const discountFactor = fv.value > 0 ? pv / fv.value : 0;
      const discountAmount = fv.value - pv;

      const curve = [];
      for (let ratePct = 0; ratePct <= Math.max(15, Math.ceil(r.value * 2)); ratePct += 1) {
        curve.push({ x: ratePct, y: presentValue(fv.value, ratePct / 100, t.value, n.value) });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'pv', label: 'Present Value (PV)', value: pv, format: 'currency', primary: true, tone: 'accent' },
            { id: 'discount', label: 'Total Discount Amount', value: discountAmount, format: 'currency' },
            { id: 'factor', label: 'Discount Factor', value: discountFactor, format: 'number', decimals: 4 },
          ],
          steps: [
            { title: 'Discount factor', expression: `DF = 1 / (1 + ${(rateDec / n.value).toFixed(4)})^${t.value * n.value}`, result: discountFactor.toFixed(6) },
            { title: 'Apply to future sum', expression: `PV = ${fmtUsd(fv.value)} × ${discountFactor.toFixed(6)}`, result: fmtUsd(pv) },
          ],
          interpretation: `Receiving ${fmtUsd(fv.value)} in ${t.value} years at a ${r.value}% annual discount rate is economically equivalent to ${fmtUsd(pv)} today.`,
          warnings: [],
          chart: {
            kind: 'line',
            title: 'Discount Rate Sensitivity',
            subtitle: 'How present value declines as the required discount rate increases',
            xLabel: 'Discount Rate (%)',
            yFormat: 'currency',
            series: [{ id: 'pv-curve', label: 'Present Value', color: 'var(--wda-blue)', data: curve }],
          },
        },
      };
    },
  },
  {
    id: 'calc-future-value',
    slug: 'future-value',
    name: 'Future Value Calculator',
    shortName: 'Future Value',
    category: 'financial-mathematics',
    pillar: 'green',
    status: 'published',
    summary: 'Estimate the future worth of a single lump-sum investment compounded at a specified annual rate.',
    formulaDisplay: 'FV = PV × (1 + r/n)^(n·t)',
    variables: [
      { symbol: 'PV', meaning: 'Present lump-sum investment ($)' },
      { symbol: 'r', meaning: 'Annual interest/growth rate' },
      { symbol: 'n', meaning: 'Compounding frequency per year' },
      { symbol: 't', meaning: 'Number of years' },
    ],
    inputs: [
      { id: 'pv', label: 'Present Value (PV)', type: 'number', defaultValue: '20000', prefix: '$', min: 0, step: 1000 },
      { id: 'rate', label: 'Annual Growth Rate', type: 'number', defaultValue: '7.5', suffix: '%', min: -50, max: 100, step: 0.25 },
      { id: 'years', label: 'Years (t)', type: 'number', defaultValue: '15', suffix: 'yrs', min: 0.5, max: 100, step: 1 },
      {
        id: 'frequency',
        label: 'Compounding Frequency (n)',
        type: 'select',
        defaultValue: '1',
        options: [
          { label: 'Annually (1/yr)', value: '1' },
          { label: 'Semi-annually (2/yr)', value: '2' },
          { label: 'Quarterly (4/yr)', value: '4' },
          { label: 'Monthly (12/yr)', value: '12' },
        ],
      },
    ],
    example: {
      title: '15-year equity lump sum',
      description: '$25,000 compounded annually at 8% for 15 years.',
      inputs: { pv: '25000', rate: '8', years: '15', frequency: '1' },
    },
    assumptions: [
      'No intermediate cash additions or withdrawals.',
      'Nominal rate held constant over the investment horizon.',
    ],
    relatedSlugs: ['present-value', 'compound-interest', 'cagr'],
    compute: (raw) => {
      const pv = parseNumber(raw.pv, 'Present Value');
      const r = parseNumber(raw.rate, 'Annual Growth Rate');
      const t = parseNumber(raw.years, 'Years');
      const n = parseNumber(raw.frequency, 'Frequency');
      if (!pv.ok) return pv;
      if (!r.ok) return r;
      if (!t.ok) return t;
      if (!n.ok) return n;
      if (pv.value < 0 || t.value <= 0 || n.value <= 0) {
        return { ok: false, error: 'Present value must be non-negative; years and frequency must be positive.' };
      }

      const rateDec = r.value / 100;
      const fv = futureValue(pv.value, rateDec, t.value, n.value);
      const gain = fv - pv.value;
      const multiple = pv.value > 0 ? fv / pv.value : 0;

      const pts = [];
      for (let y = 0; y <= Math.ceil(t.value); y++) {
        const yr = y > t.value ? t.value : y;
        pts.push({ x: yr, y: futureValue(pv.value, rateDec, yr, n.value) });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'fv', label: 'Future Value (FV)', value: fv, format: 'currency', primary: true, tone: 'positive' },
            { id: 'gain', label: 'Total Gain / Loss', value: gain, format: 'currency', tone: gain >= 0 ? 'positive' : 'negative' },
            { id: 'mult', label: 'Growth Multiple', value: multiple, format: 'ratio' },
          ],
          steps: [
            { title: 'Compute compounding factor', expression: `CF = (1 + ${rateDec.toFixed(4)}/${n.value})^(${n.value}×${t.value})`, result: multiple.toFixed(6) },
            { title: 'Calculate future value', expression: `FV = ${fmtUsd(pv.value)} × ${multiple.toFixed(6)}`, result: fmtUsd(fv) },
          ],
          interpretation: `Compounded at ${r.value}% across ${t.value} years, ${fmtUsd(pv.value)} grows to ${fmtUsd(fv)} (${multiple.toFixed(2)}× initial capital).`,
          warnings: r.value < 0 ? ['A negative growth rate models compounding value erosion over time.'] : [],
          chart: {
            kind: 'line',
            title: 'Lump-Sum Future Value Trajectory',
            xLabel: 'Years',
            yFormat: 'currency',
            series: [{ id: 'fv', label: 'Future Value', color: 'var(--wda-green)', data: pts }],
          },
        },
      };
    },
  },
  {
    id: 'calc-cagr',
    slug: 'cagr',
    name: 'CAGR Calculator',
    shortName: 'CAGR',
    category: 'investment',
    pillar: 'green',
    status: 'published',
    summary: 'Measure the smoothed Compound Annual Growth Rate connecting an investment’s starting and ending values.',
    formulaDisplay: 'CAGR = (EV / BV)^(1 / n) − 1',
    variables: [
      { symbol: 'BV', meaning: 'Beginning value ($)' },
      { symbol: 'EV', meaning: 'Ending value ($)' },
      { symbol: 'n', meaning: 'Number of years' },
    ],
    inputs: [
      { id: 'begin', label: 'Beginning Value (BV)', type: 'number', defaultValue: '10000', prefix: '$', min: 0.01, step: 500 },
      { id: 'end', label: 'Ending Value (EV)', type: 'number', defaultValue: '24500', prefix: '$', min: 0.01, step: 500 },
      { id: 'years', label: 'Holding Period (Years)', type: 'number', defaultValue: '8', suffix: 'yrs', min: 0.1, max: 100, step: 0.5 },
    ],
    example: {
      title: '10-year revenue expansion',
      description: 'Revenue increasing from $42M to $118M over 10 years.',
      inputs: { begin: '42', end: '118', years: '10' },
    },
    assumptions: [
      'Both beginning and ending values must be strictly positive.',
      'Does not reflect intra-period volatility or intermediate cash flows.',
    ],
    relatedSlugs: ['roi', 'compound-interest', 'sharpe-ratio'],
    compute: (raw) => {
      const b = parseNumber(raw.begin, 'Beginning Value');
      const e = parseNumber(raw.end, 'Ending Value');
      const t = parseNumber(raw.years, 'Holding Period');
      if (!b.ok) return b;
      if (!e.ok) return e;
      if (!t.ok) return t;
      if (b.value <= 0 || e.value <= 0 || t.value <= 0) {
        return { ok: false, error: 'Beginning value, ending value, and holding period must all be strictly positive.' };
      }

      const rate = cagr(b.value, e.value, t.value);
      const totalReturn = (e.value - b.value) / b.value;
      const multiple = e.value / b.value;
      const pts = [];
      for (let y = 0; y <= Math.ceil(t.value); y++) {
        const yr = y > t.value ? t.value : y;
        pts.push({ x: yr, y: b.value * Math.pow(1 + rate, yr) });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'cagr', label: 'CAGR (Annualised)', value: rate * 100, format: 'percent', primary: true, tone: rate >= 0 ? 'positive' : 'negative' },
            { id: 'total', label: 'Cumulative Return', value: totalReturn * 100, format: 'percent' },
            { id: 'mult', label: 'Ending Multiple', value: multiple, format: 'ratio' },
          ],
          steps: [
            { title: 'Compute value ratio', expression: `EV / BV = ${fmtUsd(e.value)} / ${fmtUsd(b.value)}`, result: multiple.toFixed(6) },
            { title: 'Annualise over n years', expression: `CAGR = ${multiple.toFixed(4)}^(1 / ${t.value}) − 1`, result: fmtPct(rate, 2) },
          ],
          interpretation: `Growing from ${fmtUsd(b.value)} to ${fmtUsd(e.value)} over ${t.value} years corresponds to a smoothed annual growth rate of ${fmtPct(rate, 2)} (total return ${fmtPct(totalReturn, 2)}).`,
          warnings: ['CAGR masks interim drawdowns and volatility; always evaluate alongside maximum drawdown or standard deviation.'],
          chart: {
            kind: 'line',
            title: 'Implied Smooth CAGR Growth Path',
            xLabel: 'Years',
            yFormat: 'currency',
            series: [{ id: 'cagr-path', label: 'Smoothed Value', color: 'var(--wda-green)', data: pts }],
          },
        },
      };
    },
  },
  {
    id: 'calc-roi',
    slug: 'roi',
    name: 'ROI Calculator',
    shortName: 'ROI',
    category: 'investment',
    pillar: 'green',
    status: 'published',
    summary: 'Calculate net profit, percentage Return on Investment, and capital multiple for any investment or project.',
    formulaDisplay: 'ROI = (Final Value − Initial Cost) / Initial Cost × 100%',
    variables: [
      { symbol: 'Final Value', meaning: 'Ending proceeds or current value' },
      { symbol: 'Initial Cost', meaning: 'Total capital invested' },
    ],
    inputs: [
      { id: 'cost', label: 'Initial Investment Cost', type: 'number', defaultValue: '25000', prefix: '$', min: 0.01, step: 500 },
      { id: 'final', label: 'Final Value / Proceeds', type: 'number', defaultValue: '34750', prefix: '$', min: 0, step: 500 },
    ],
    example: {
      title: 'Equipment upgrade return',
      description: 'Invest $80,000 in automation returning $116,000 in net value.',
      inputs: { cost: '80000', final: '116000' },
    },
    assumptions: [
      'Does not account for the length of the holding period (use CAGR for annualised comparison).',
      'Assumes all relevant costs and fees are included in Initial Investment Cost.',
    ],
    relatedSlugs: ['cagr', 'npv', 'irr'],
    compute: (raw) => {
      const c = parseNumber(raw.cost, 'Initial Cost');
      const f = parseNumber(raw.final, 'Final Value');
      if (!c.ok) return c;
      if (!f.ok) return f;
      if (c.value <= 0) return { ok: false, error: 'Initial investment cost must be greater than zero.' };

      const res = roi(c.value, f.value);
      return {
        ok: true,
        result: {
          outputs: [
            { id: 'roi', label: 'Return on Investment (ROI)', value: res.roiDecimal * 100, format: 'percent', primary: true, tone: res.netProfit >= 0 ? 'positive' : 'negative' },
            { id: 'profit', label: 'Net Profit / (Loss)', value: res.netProfit, format: 'currency', tone: res.netProfit >= 0 ? 'positive' : 'negative' },
            { id: 'moic', label: 'Multiple on Invested Capital', value: f.value / c.value, format: 'ratio' },
          ],
          steps: [
            { title: 'Net profit', expression: `${fmtUsd(f.value)} − ${fmtUsd(c.value)}`, result: fmtUsd(res.netProfit) },
            { title: 'Divide by initial cost', expression: `${fmtUsd(res.netProfit)} / ${fmtUsd(c.value)} × 100`, result: fmtPct(res.roiDecimal, 2) },
          ],
          interpretation: `Your investment generated a net ${res.netProfit >= 0 ? 'gain' : 'loss'} of ${fmtUsd(res.netProfit)}, representing an ROI of ${fmtPct(res.roiDecimal, 2)} (${(f.value / c.value).toFixed(2)}× MOIC).`,
          warnings: [],
          chart: {
            kind: 'bar',
            title: 'Capital Invested vs. Final Proceeds',
            yFormat: 'currency',
            bars: [
              { label: 'Initial Cost', value: c.value, color: 'var(--wda-brown)' },
              { label: 'Final Value', value: f.value, color: res.netProfit >= 0 ? 'var(--wda-green)' : 'var(--negative)' },
              { label: 'Net Profit', value: res.netProfit, color: res.netProfit >= 0 ? 'var(--wda-blue)' : 'var(--negative)' },
            ],
          },
        },
      };
    },
  },
  {
    id: 'calc-npv',
    slug: 'npv',
    name: 'NPV Calculator',
    shortName: 'NPV',
    category: 'corporate-finance',
    pillar: 'brown',
    status: 'published',
    featured: true,
    summary: 'Discount a sequence of project cash flows to evaluate value creation relative to the required cost of capital.',
    formulaDisplay: 'NPV = Σ [ CFₜ / (1 + r)ᵗ ]  for t = 0, 1, …, N',
    variables: [
      { symbol: 'CF₀', meaning: 'Initial investment (usually negative)' },
      { symbol: 'CFₜ', meaning: 'Expected cash flow in period t' },
      { symbol: 'r', meaning: 'Discount rate (WACC or hurdle rate)' },
    ],
    inputs: [
      { id: 'rate', label: 'Discount Rate (r)', type: 'number', defaultValue: '10', suffix: '%', min: 0, max: 100, step: 0.5 },
      {
        id: 'cashflows',
        label: 'Cash Flows (t = 0, 1, 2, …)',
        type: 'cashflows',
        defaultValue: '-100000, 32000, 36000, 41000, 38000',
        helpText: 'Comma-separated list starting with Year 0 initial outlay (e.g. -100000, 32000, …).',
      },
    ],
    example: {
      title: 'Solar plant capital budgeting',
      description: 'Initial $250,000 outlay with 5 annual inflows discounted at 8.5%.',
      inputs: { rate: '8.5', cashflows: '-250000, 65000, 72000, 78000, 74000, 68000' },
    },
    assumptions: [
      'Cash flows occur at equally spaced period ends (t = 0 is immediate).',
      'Intermediate cash inflows are assumed reinvested at the discount rate r.',
      'Positive NPV indicates value added above the hurdle rate.',
    ],
    relatedSlugs: ['irr', 'wacc', 'present-value'],
    compute: (raw) => {
      const r = parseNumber(raw.rate, 'Discount Rate');
      const cfs = parseNumberSeries(raw.cashflows, 'Cash Flows', 2);
      if (!r.ok) return r;
      if (!cfs.ok) return cfs;
      if (r.value < 0) return { ok: false, error: 'Discount rate must be non-negative.' };

      const rateDec = r.value / 100;
      const npvVal = npv(rateDec, cfs.values);
      const totalUndiscounted = cfs.values.reduce((a, b) => a + b, 0);
      const pvInflows = cfs.values.slice(1).reduce((acc, cf, i) => acc + cf / Math.pow(1 + rateDec, i + 1), 0);
      const profitabilityIndex = cfs.values[0] < 0 ? pvInflows / Math.abs(cfs.values[0]) : NaN;
      const projectIrr = irr(cfs.values);

      const bars = cfs.values.map((cf, t) => ({
        label: `t=${t}`,
        value: cf / Math.pow(1 + rateDec, t),
        color: cf >= 0 ? 'var(--wda-green)' : 'var(--negative)',
      }));

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'npv', label: 'Net Present Value (NPV)', value: npvVal, format: 'currency', primary: true, tone: npvVal >= 0 ? 'positive' : 'negative' },
            { id: 'undisc', label: 'Total Undiscounted Cash', value: totalUndiscounted, format: 'currency' },
            ...(Number.isFinite(profitabilityIndex)
              ? [{ id: 'pi', label: 'Profitability Index (PI)', value: profitabilityIndex, format: 'ratio' as const }]
              : []),
            ...(projectIrr !== null
              ? [{ id: 'irr', label: 'Implied IRR', value: projectIrr * 100, format: 'percent' as const, tone: 'accent' as const }]
              : []),
          ],
          steps: cfs.values.slice(0, 6).map((cf, t) => ({
            title: `Period t=${t} discounted cash flow`,
            expression: `${fmtUsd(cf)} / (1 + ${rateDec.toFixed(4)})^${t}`,
            result: fmtUsd(cf / Math.pow(1 + rateDec, t)),
          })),
          interpretation:
            npvVal > 0
              ? `At a ${r.value}% discount rate, the project creates ${fmtUsd(npvVal)} of net value and exceeds its hurdle rate.`
              : npvVal < 0
                ? `At a ${r.value}% discount rate, the project destroys ${fmtUsd(Math.abs(npvVal))} of value and falls below its hurdle rate.`
                : `The project breaks even exactly at the ${r.value}% discount rate (NPV = $0).`,
          warnings: cfs.values.length > 6 ? ['Step breakdown displays the first 6 periods; all periods are included in the NPV calculation and chart.'] : [],
          chart: {
            kind: 'bar',
            title: 'Present Value of Cash Flows by Period',
            yFormat: 'currency',
            bars,
          },
        },
      };
    },
  },
  {
    id: 'calc-irr',
    slug: 'irr',
    name: 'IRR Calculator',
    shortName: 'IRR',
    category: 'corporate-finance',
    pillar: 'brown',
    status: 'published',
    featured: true,
    summary: 'Solve numerically for the Internal Rate of Return (discount rate at which Net Present Value equals zero).',
    formulaDisplay: '0 = Σ [ CFₜ / (1 + IRR)ᵗ ]  for t = 0, 1, …, N',
    variables: [
      { symbol: 'CFₜ', meaning: 'Net cash flow in period t' },
      { symbol: 'IRR', meaning: 'Discount rate setting NPV = 0' },
    ],
    inputs: [
      {
        id: 'cashflows',
        label: 'Cash Flows (t = 0, 1, 2, …)',
        type: 'cashflows',
        defaultValue: '-120000, 35000, 42000, 48000, 52000',
        helpText: 'Must contain at least one negative and one positive cash flow.',
      },
      { id: 'hurdle', label: 'Comparison Hurdle Rate', type: 'number', defaultValue: '10', suffix: '%', min: 0, max: 100, step: 0.5 },
    ],
    example: {
      title: 'Private equity buyout cash flows',
      description: 'Equity cheque of -$500k returning 4 annual distributions.',
      inputs: { cashflows: '-500000, 110000, 150000, 210000, 340000', hurdle: '12' },
    },
    assumptions: [
      'Solved via Newton-Raphson with safeguarded bisection fallback (tolerance 1e-10).',
      'Non-conventional cash flows with multiple sign changes may yield multiple mathematically valid IRRs.',
      'Assumes intermediate cash flows are reinvested at the IRR itself.',
    ],
    relatedSlugs: ['npv', 'wacc', 'cagr'],
    compute: (raw) => {
      const cfs = parseNumberSeries(raw.cashflows, 'Cash Flows', 2);
      const hurdle = parseNumber(raw.hurdle, 'Hurdle Rate');
      if (!cfs.ok) return cfs;
      if (!hurdle.ok) return hurdle;

      const rate = irr(cfs.values);
      if (rate === null) {
        return {
          ok: false,
          error: 'Could not find a valid IRR. Ensure cash flows include at least one negative outflow and one positive inflow.',
        };
      }
      const npvAtHurdle = npv(hurdle.value / 100, cfs.values);
      const spread = rate * 100 - hurdle.value;
      let signChanges = 0;
      for (let i = 1; i < cfs.values.length; i++) {
        if (Math.sign(cfs.values[i]) !== 0 && Math.sign(cfs.values[i - 1]) !== 0 && Math.sign(cfs.values[i]) !== Math.sign(cfs.values[i - 1])) {
          signChanges++;
        }
      }

      const maxPlotRate = Math.max(25, Math.ceil(rate * 100 * 1.5));
      const profile = [];
      for (let rPct = 0; rPct <= maxPlotRate; rPct += Math.max(1, Math.round(maxPlotRate / 25))) {
        profile.push({ x: rPct, y: npv(rPct / 100, cfs.values) });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'irr', label: 'Internal Rate of Return (IRR)', value: rate * 100, format: 'percent', primary: true, tone: spread >= 0 ? 'positive' : 'negative' },
            { id: 'spread', label: 'Spread vs. Hurdle Rate', value: spread, format: 'percent', tone: spread >= 0 ? 'positive' : 'negative' },
            { id: 'npv-hurdle', label: `NPV at ${hurdle.value}% Hurdle`, value: npvAtHurdle, format: 'currency' },
          ],
          steps: [
            { title: 'Numerical root finding', expression: 'Solve NPV(r) = 0 using Newton-Raphson + bisection', result: fmtPct(rate, 4) },
            { title: 'Verify residual NPV', expression: `NPV(${fmtPct(rate, 4)})`, result: fmtUsd(npv(rate, cfs.values), 4) },
            { title: 'Compare to hurdle rate', expression: `${fmtPct(rate, 2)} − ${hurdle.value.toFixed(2)}%`, result: `${spread >= 0 ? '+' : ''}${spread.toFixed(2)} pts` },
          ],
          interpretation: `The project’s internal rate of return is ${fmtPct(rate, 2)}, which is ${Math.abs(spread).toFixed(2)} percentage points ${spread >= 0 ? 'above' : 'below'} your ${hurdle.value}% hurdle rate.`,
          warnings: signChanges > 1 ? [`Cash flows change sign ${signChanges} times — multiple IRRs may exist. Cross-check with NPV profile.`] : [],
          chart: {
            kind: 'line',
            title: 'NPV Profile Across Discount Rates',
            subtitle: 'Curve crosses zero at the Internal Rate of Return (IRR)',
            xLabel: 'Discount Rate (%)',
            yFormat: 'currency',
            series: [{ id: 'npv-prof', label: 'Project NPV', color: 'var(--wda-brown)', data: profile }],
          },
        },
      };
    },
  },
  {
    id: 'calc-wacc',
    slug: 'wacc',
    name: 'WACC Calculator',
    shortName: 'WACC',
    category: 'corporate-finance',
    pillar: 'brown',
    status: 'published',
    featured: true,
    summary: 'Compute a firm’s Weighted Average Cost of Capital across equity and after-tax debt financing.',
    formulaDisplay: 'WACC = (E/V) × Rₑ + (D/V) × R_d × (1 − T)',
    variables: [
      { symbol: 'E', meaning: 'Market value of equity' },
      { symbol: 'D', meaning: 'Market value of total debt' },
      { symbol: 'V', meaning: 'Total enterprise capital (E + D)' },
      { symbol: 'Rₑ / R_d', meaning: 'Cost of equity / pre-tax cost of debt' },
      { symbol: 'T', meaning: 'Corporate marginal tax rate' },
    ],
    inputs: [
      { id: 'equity', label: 'Market Value of Equity (E)', type: 'number', defaultValue: '700', prefix: '$', min: 0, step: 50, helpText: 'Use consistent units (e.g. $M or $B).' },
      { id: 'debt', label: 'Market Value of Debt (D)', type: 'number', defaultValue: '300', prefix: '$', min: 0, step: 50 },
      { id: 're', label: 'Cost of Equity (Rₑ)', type: 'number', defaultValue: '9.5', suffix: '%', min: 0, max: 50, step: 0.25 },
      { id: 'rd', label: 'Pre-Tax Cost of Debt (R_d)', type: 'number', defaultValue: '5.2', suffix: '%', min: 0, max: 50, step: 0.1 },
      { id: 'tax', label: 'Corporate Tax Rate (T)', type: 'number', defaultValue: '21', suffix: '%', min: 0, max: 60, step: 0.5 },
    ],
    example: {
      title: 'Investment-grade corporate capital structure',
      description: '$120B equity, $30B debt, 9.2% cost of equity, 4.8% pre-tax debt, 21% tax rate.',
      inputs: { equity: '120', debt: '30', re: '9.2', rd: '4.8', tax: '21' },
    },
    assumptions: [
      'Uses market values of debt and equity rather than accounting book values.',
      'Assumes interest payments are fully tax-deductible at marginal tax rate T.',
      'Excludes preferred equity (add separately in full enterprise modelling).',
    ],
    relatedSlugs: ['capm', 'npv', 'irr'],
    compute: (raw) => {
      const e = parseNumber(raw.equity, 'Equity Value');
      const d = parseNumber(raw.debt, 'Debt Value');
      const re = parseNumber(raw.re, 'Cost of Equity');
      const rd = parseNumber(raw.rd, 'Cost of Debt');
      const tax = parseNumber(raw.tax, 'Tax Rate');
      if (!e.ok) return e;
      if (!d.ok) return d;
      if (!re.ok) return re;
      if (!rd.ok) return rd;
      if (!tax.ok) return tax;
      if (e.value + d.value <= 0) return { ok: false, error: 'Total capital (Equity + Debt) must be positive.' };
      if (tax.value < 0 || tax.value > 100) return { ok: false, error: 'Tax rate must be between 0% and 100%.' };

      const res = wacc(e.value, d.value, re.value / 100, rd.value / 100, tax.value / 100);
      return {
        ok: true,
        result: {
          outputs: [
            { id: 'wacc', label: 'WACC', value: res.waccDecimal * 100, format: 'percent', primary: true, tone: 'accent' },
            { id: 'after-tax-debt', label: 'After-Tax Cost of Debt', value: res.afterTaxCostOfDebt * 100, format: 'percent' },
            { id: 'eq-wt', label: 'Equity Weight (E/V)', value: res.equityWeight * 100, format: 'percent' },
            { id: 'dt-wt', label: 'Debt Weight (D/V)', value: res.debtWeight * 100, format: 'percent' },
          ],
          steps: [
            { title: 'Capital weights', expression: `V = ${e.value} + ${d.value} = ${res.totalCapital}`, result: `E/V = ${fmtPct(res.equityWeight)}, D/V = ${fmtPct(res.debtWeight)}` },
            { title: 'After-tax cost of debt', expression: `${rd.value}% × (1 − ${(tax.value / 100).toFixed(2)})`, result: fmtPct(res.afterTaxCostOfDebt) },
            { title: 'Weighted average', expression: `${(res.equityWeight).toFixed(3)}×${re.value}% + ${(res.debtWeight).toFixed(3)}×${fmtPct(res.afterTaxCostOfDebt)}`, result: fmtPct(res.waccDecimal) },
          ],
          interpretation: `With ${fmtPct(res.equityWeight, 1)} equity and ${fmtPct(res.debtWeight, 1)} debt, the firm’s blended hurdle rate for DCF discounting is ${fmtPct(res.waccDecimal, 2)}.`,
          warnings: res.debtWeight > 0.7 ? ['High leverage (>70% debt) may warrant a credit-spread adjustment in the cost of debt and equity beta.'] : [],
          chart: {
            kind: 'donut',
            title: 'Capital Structure Weights',
            slices: [
              { id: 'equity', label: `Equity (${fmtPct(res.equityWeight, 1)})`, value: e.value, color: 'var(--wda-blue)' },
              { id: 'debt', label: `Debt (${fmtPct(res.debtWeight, 1)})`, value: d.value, color: 'var(--wda-brown)' },
            ],
          },
        },
      };
    },
  },
  {
    id: 'calc-capm',
    slug: 'capm',
    name: 'CAPM Calculator',
    shortName: 'CAPM',
    category: 'corporate-finance',
    pillar: 'brown',
    status: 'published',
    summary: 'Estimate an equity’s required rate of return from the risk-free rate, systematic beta, and market return.',
    formulaDisplay: 'E(Rᵢ) = R_f + βᵢ × [ E(R_m) − R_f ]',
    variables: [
      { symbol: 'R_f', meaning: 'Risk-free interest rate' },
      { symbol: 'βᵢ', meaning: 'Stock beta (systematic risk sensitivity)' },
      { symbol: 'E(R_m)', meaning: 'Expected market return' },
    ],
    inputs: [
      { id: 'rf', label: 'Risk-Free Rate (R_f)', type: 'number', defaultValue: '4.25', suffix: '%', min: -5, max: 30, step: 0.1 },
      { id: 'beta', label: 'Asset Beta (β)', type: 'number', defaultValue: '1.15', step: 0.05, min: -2, max: 5 },
      { id: 'rm', label: 'Expected Market Return', type: 'number', defaultValue: '9.5', suffix: '%', min: -20, max: 50, step: 0.25 },
    ],
    example: {
      title: 'Defensive utility stock (β = 0.65)',
      description: 'Estimate required cost of equity for a low-beta regulated utility.',
      inputs: { rf: '4.25', beta: '0.65', rm: '9.5' },
    },
    assumptions: [
      'Markets are frictionless with diversified investors pricing only systematic risk.',
      'Beta is typically estimated from historical regressions and may shift over time.',
    ],
    relatedSlugs: ['wacc', 'sharpe-ratio', 'portfolio-return'],
    compute: (raw) => {
      const rf = parseNumber(raw.rf, 'Risk-Free Rate');
      const beta = parseNumber(raw.beta, 'Beta');
      const rm = parseNumber(raw.rm, 'Expected Market Return');
      if (!rf.ok) return rf;
      if (!beta.ok) return beta;
      if (!rm.ok) return rm;

      const res = capm(rf.value / 100, beta.value, rm.value / 100);
      const sml = [];
      for (let b = 0; b <= Math.max(2, beta.value + 0.5); b += 0.25) {
        sml.push({ x: Number(b.toFixed(2)), y: capm(rf.value / 100, b, rm.value / 100).expectedReturn * 100 });
      }

      return {
        ok: true,
        result: {
          outputs: [
            { id: 'er', label: 'Expected Return E(Rᵢ)', value: res.expectedReturn * 100, format: 'percent', primary: true, tone: 'accent' },
            { id: 'erp', label: 'Equity Risk Premium', value: res.equityRiskPremium * 100, format: 'percent' },
            { id: 'asset-prem', label: 'Asset Risk Compensation', value: beta.value * res.equityRiskPremium * 100, format: 'percent' },
          ],
          steps: [
            { title: 'Market Equity Risk Premium', expression: `${rm.value}% − ${rf.value}%`, result: fmtPct(res.equityRiskPremium) },
            { title: 'Multiply by Beta & add R_f', expression: `${rf.value}% + ${beta.value} × ${fmtPct(res.equityRiskPremium)}`, result: fmtPct(res.expectedReturn) },
          ],
          interpretation: `With a beta of ${beta.value}, investors demand ${fmtPct(res.expectedReturn)} to hold this asset — ${beta.value > 1 ? 'more volatile than' : beta.value < 1 ? 'less volatile than' : 'in line with'} the broad market.`,
          warnings: res.equityRiskPremium <= 0 ? ['Expected market return is at or below the risk-free rate, producing a non-positive equity risk premium.'] : [],
          chart: {
            kind: 'line',
            title: 'Security Market Line (SML)',
            subtitle: 'Expected return plotted linearly against systematic beta (β)',
            xLabel: 'Beta (β)',
            yFormat: 'percent',
            series: [{ id: 'sml', label: 'Required Return (%)', color: 'var(--wda-blue)', data: sml }],
          },
        },
      };
    },
  },
];
