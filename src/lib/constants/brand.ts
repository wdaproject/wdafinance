import type { BrandPillar, CalculatorCategoryId } from '@/lib/types';

export const BRAND = {
  name: 'WDA Finance',
  shortName: 'wdafinance',
  parentName: 'World Data Analysis Project',
  acronym: 'WDA',
  tagline: 'Understand Finance. Analyse Markets. Make Better Financial Decisions.',
  subtitle:
    'Explore global financial markets, analyse investments, calculate financial outcomes and understand the mathematics behind finance.',
  demoNotice:
    'Demonstration Data: Market prices, company financials, crypto metrics and yield curves on this preview frontend are illustrative placeholder figures pending verified provider connections. Nothing here constitutes investment advice.',
  disclaimerShort:
    'Educational & informational purposes only. WDA Finance does not provide investment, tax, or legal advice. Projections are mathematical illustrations, not guaranteed outcomes.',
} as const;

export const ECOSYSTEM_LINKS = [
  {
    name: 'datastatviz',
    url: 'https://datastatviz.org',
    description: 'Flagship global data analysis and data storytelling platform.',
  },
  {
    name: 'WDA Charts Database',
    url: 'https://charts.datastatviz.org',
    description: 'Library of interactive D3.js data visualisations across the ecosystem.',
  },
  {
    name: 'WDA Finance',
    url: '/',
    description: 'Specialist financial intelligence, calculators, research & tools.',
  },
] as const;

export const PILLAR_COLORS: Record<
  BrandPillar,
  { solid: string; soft: string; text: string; label: string; cssVar: string }
> = {
  green: {
    solid: '#1b6b45',
    soft: 'var(--wda-green-soft)',
    text: 'var(--wda-green-text)',
    label: 'Growth & Wealth',
    cssVar: 'var(--wda-green)',
  },
  brown: {
    solid: '#7c4d2b',
    soft: 'var(--wda-brown-soft)',
    text: 'var(--wda-brown-text)',
    label: 'Capital & Fundamentals',
    cssVar: 'var(--wda-brown)',
  },
  blue: {
    solid: '#145c8e',
    soft: 'var(--wda-blue-soft)',
    text: 'var(--wda-blue-text)',
    label: 'Markets & Quant',
    cssVar: 'var(--wda-blue)',
  },
};

export const CHART_PALETTE = [
  'var(--chart-series-1)',
  'var(--chart-series-2)',
  'var(--chart-series-3)',
  'var(--chart-series-4)',
  'var(--chart-series-5)',
  'var(--chart-series-6)',
  'var(--chart-series-7)',
  'var(--chart-series-8)',
] as const;

export const CALCULATOR_CATEGORIES: Record<
  CalculatorCategoryId,
  { label: string; description: string; pillar: BrandPillar }
> = {
  'financial-mathematics': {
    label: 'Financial Mathematics',
    description: 'Time value of money, compounding, discounting, and growth rates.',
    pillar: 'blue',
  },
  investment: {
    label: 'Investment & Returns',
    description: 'Return measurement, wealth accumulation, and profitability metrics.',
    pillar: 'green',
  },
  stocks: {
    label: 'Equities & Stocks',
    description: 'Valuation multiples, dividend metrics, and equity return analysis.',
    pillar: 'green',
  },
  bonds: {
    label: 'Bonds & Fixed Income',
    description: 'Yield to maturity, bond valuation, and fixed-income sensitivity.',
    pillar: 'brown',
  },
  loans: {
    label: 'Loans & Mortgages',
    description: 'Amortisation schedules, periodic payments, and interest costs.',
    pillar: 'brown',
  },
  'corporate-finance': {
    label: 'Corporate Finance',
    description: 'Capital budgeting, cost of capital, and project appraisal models.',
    pillar: 'brown',
  },
  'portfolio-management': {
    label: 'Portfolio Management',
    description: 'Expected return, variance, diversification, and efficiency ratios.',
    pillar: 'blue',
  },
  'risk-management': {
    label: 'Risk Management',
    description: 'Tail risk, drawdown, volatility, and downside risk metrics.',
    pillar: 'blue',
  },
  derivatives: {
    label: 'Derivatives & Options',
    description: 'Option pricing, Black-Scholes, Greeks, and payoff geometry.',
    pillar: 'blue',
  },
};

export interface NavItem {
  href: string;
  label: string;
  dropdown?: 'markets' | 'calculators' | 'divisions';
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/markets', label: 'Markets', dropdown: 'markets' },
  { href: '/calculators', label: 'Calculators', dropdown: 'calculators' },
  { href: '/charts', label: 'Financial Charts' },
  { href: '/corporate-finance', label: 'Corporate Finance' },
  { href: '/quantitative-finance', label: 'Quantitative' },
  { href: '/research', label: 'Research' },
  { href: '/education', label: 'Education' },
  { href: '/about', label: 'About' },
];
